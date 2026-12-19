"""Verify a local Pip App Store export on macOS before opening Transporter."""

import argparse
import datetime
import json
import plistlib
import subprocess
import sys
import tempfile
from pathlib import Path

TEAM = "3CWB876YY4"
BUNDLE = "app.pip.fieldguide"
APP_ID = f"{TEAM}.{BUNDLE}"


def require(condition, message):
    if not condition:
        raise SystemExit(f"Do not upload. {message}")


def check(ipa, root):
    config = json.loads((Path(__file__).resolve().parents[1] / "app.json").read_text())["expo"]
    subprocess.run(["ditto", "-x", "-k", ipa, root], check=True)
    app = root / "Payload" / "Pip.app"
    require(app.is_dir(), "Expected Payload/Pip.app.")
    info = plistlib.loads((app / "Info.plist").read_bytes())
    require(
        info["CFBundleIdentifier"] == config["ios"]["bundleIdentifier"] == BUNDLE,
        "Unexpected bundle ID.",
    )

    decode = ["security", "cms", "-D", "-i", app / "embedded.mobileprovision"]
    profile = plistlib.loads(subprocess.check_output(decode))
    entitlements = profile["Entitlements"]
    require(profile["TeamIdentifier"] == [TEAM], "Wrong profile team.")
    require(
        not profile.get("ProvisionedDevices") and not profile.get("ProvisionsAllDevices"),
        "Device or enterprise profile. Export for App Store Connect.",
    )
    require(
        entitlements.get("application-identifier") == APP_ID
        and entitlements.get("beta-reports-active") is True
        and entitlements.get("get-task-allow") is False,
        "Expected an explicit App Store profile with TestFlight enabled.",
    )
    now = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None)
    require(profile["ExpirationDate"] > now, "Expired profile.")

    # Check the actual code signature independently of the embedded profile.
    requirement = (
        f'anchor apple generic and identifier "{BUNDLE}" '
        f'and certificate leaf[subject.OU] = "{TEAM}" '
        'and certificate leaf[subject.CN] = "Apple Distribution:"* '
        f'and entitlement["application-identifier"] = "{APP_ID}" '
        f'and entitlement["com.apple.developer.team-identifier"] = "{TEAM}" '
        'and entitlement["beta-reports-active"] and !entitlement["get-task-allow"]'
    )
    subprocess.run(["codesign", "--verify", "--deep", "--strict", app], check=True)
    subprocess.run(["codesign", "--verify", "-R=" + requirement, app], check=True)
    subprocess.run(["codesign", "-d", "--extract-certificates", app], cwd=root, check=True)
    leaf = root / "codesign0"
    require(
        leaf.read_bytes() in profile["DeveloperCertificates"],
        "The profile lacks the actual signing certificate (90161).",
    )
    subprocess.run(
        ["openssl", "x509", "-inform", "DER", "-in", leaf, "-noout", "-checkend", "0"],
        check=True,
    )

    version, build = info["CFBundleShortVersionString"], info["CFBundleVersion"]
    require(
        (version, build) == (config["version"], config["ios"]["buildNumber"]),
        f"Export {version} ({build}) differs from app.json.",
    )
    print(f"Verified App Store signing for {APP_ID} {version} ({build}).")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ipa", type=Path, help="Trusted local Xcode export")
    args = parser.parse_args()
    require(sys.platform == "darwin", "Run on macOS with Xcode.")
    try:
        with tempfile.TemporaryDirectory() as folder:
            check(args.ipa.resolve(), Path(folder).resolve())
    except (OSError, subprocess.CalledProcessError, KeyError, plistlib.InvalidFileException) as error:
        sys.exit(f"Do not upload. Could not verify the export. {error}")
