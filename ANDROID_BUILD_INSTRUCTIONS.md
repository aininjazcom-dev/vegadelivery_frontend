# Android Build Instructions

Since the automated environment cannot generate the Android project files, please run the following commands in your **VS Code Terminal** to set up the project, and then use **Android Studio** to build the APK.

## Phase 1: Setup in VS Code Terminal

Run these commands one by one:

1.  **Build the Web Project:**
    ```bash
    npm run build
    ```

2.  **Initialize Capacitor:**
    ```bash
    npx cap init VegaDelivery io.vega.delivery --web-dir dist
    ```

3.  **Add Android Platform:**
    ```bash
    npx cap add android
    ```

4.  **Sync Plugins and Assets:**
    ```bash
    npx cap sync
    ```

## Phase 2: Build APK in Android Studio

1.  Open **Android Studio**.
2.  Click **Open** (or File > Open).
3.  Navigate to your project folder (`vedelivery`) and select the **`android`** folder inside it. Click **OK**.
    *   *Note: Make sure you select the `android` folder, not the root `vedelivery` folder.*
4.  Wait for the project to load. You will see a "Gradle Sync" progress bar at the bottom. Wait for it to finish successfully.
5.  Once loaded, go to the top menu bar:
    *   Click **Build**
    *   Select **Build Bundle(s) / APK(s)**
    *   Click **Build APK(s)**
6.  Wait for the build to complete. A notification pop-up will appear in the bottom right corner.
7.  Click the blue **"locate"** link in that notification.
8.  This will open a folder containing your new `app-debug.apk`. Transfer this file to your phone to install it!
