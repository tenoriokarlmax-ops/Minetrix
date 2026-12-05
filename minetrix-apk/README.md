# Minetrix APK

1. Create a new GitHub repo and upload everything in this folder (keep the `.github` folder).
2. Go to the repo's Actions tab, pick "Build Minetrix APK", click Run workflow.
   Download Minetrix.apk from the run's Artifacts.
3. For a public download: tag a release (git tag v1.0.0 && git push origin v1.0.0).
   The APK is attached to the GitHub Release automatically.

The APK is a debug build, signed with Android's debug key. It installs on any phone
(allow "Install unknown apps"). Play Store needs a release keystore.
