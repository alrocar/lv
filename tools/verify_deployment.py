"""Verify a real PR deployment, rather than a pre-existing live homepage."""

import json
import os
from pathlib import Path
import time
from urllib.parse import urlsplit
from urllib.request import Request, urlopen


def verify():
    raw_url = os.environ.get("DEPLOYMENT_URL", "").strip()
    if not raw_url:
        raise ValueError("Cloudflare did not return a deployment URL")
    url = raw_url.split()[0].rstrip("/")
    parsed = urlsplit(url)
    pr = os.environ["PR_NUMBER"]
    if (parsed.scheme != "https" or not parsed.hostname
            or not parsed.hostname.endswith(".workers.dev")
            or not parsed.hostname.startswith(f"lv-pr-{pr}.")):
        raise ValueError("Deployment URL does not identify this PR's separate Worker")
    expected = {
        "commit": os.environ["DEPLOY_COMMIT"],
        "run_id": os.environ["DEPLOY_RUN_ID"],
        "pull_request": pr,
    }
    for attempt in range(1, 5):
        try:
            request = Request(url + "/__deployment.json", headers={
                "User-Agent": "LV-Deployment-Verification/1.0",
                "Cache-Control": "no-cache",
            })
            with urlopen(request, timeout=8) as response:
                if json.load(response) != expected:
                    raise ValueError("Published commit or run does not match this workflow")
                if "noindex" not in response.headers.get("X-Robots-Tag", "").lower():
                    raise ValueError("The published preview is missing its noindex header")
            homepage = Request(url + "/", headers={"User-Agent": "LV-Deployment-Verification/1.0"})
            with urlopen(homepage, timeout=8) as response:
                if "<html" not in response.read(65536).decode("utf-8", errors="replace").lower():
                    raise ValueError("Preview homepage did not return HTML")
                if "noindex" not in response.headers.get("X-Robots-Tag", "").lower():
                    raise ValueError("Preview homepage is missing its noindex header")
            print(f"Verified PR {pr}: {expected['commit']} at {url}")
            summary = os.environ.get("GITHUB_STEP_SUMMARY")
            if summary:
                with Path(summary).open("a") as output:
                    output.write(f"### Verified Cloudflare preview\n\n{url}\n\n"
                                 f"Commit: `{expected['commit']}`\n")
            return
        except Exception as error:
            if attempt == 4:
                raise
            print(f"Deployment verification retry {attempt}: {error}")
            time.sleep(3)


if __name__ == "__main__":
    verify()
