# Deployment Guide for Vega Delivery

This guide covers how to deploy your application to the **Web** and the **Google Play Store (Android)**.

---

## 🌎 Part 1: Web Deployment (Hosting)

Since this is a React application, you can host it for free on platforms like **Netlify** or **Vercel**.

### Step 1: Create the Production Build
1.  Open your VS Code Terminal.
2.  Run the build command:
    ```bash
    npm run build
    ```
    *   This will create a folder named **`dist`** in your project directory (`vedelivery/dist`).
    *   This folder contains your optimized website.

### Step 2: Deploy to Netlify (Easiest Method)
1.  Go to [Netlify.com](https://www.netlify.com/) and sign up (or log in).
2.  Once logged in, go to the "Sites" tab.
3.  You will see a box that says **"Drag and drop your site output folder here"**.
4.  Open your file explorer on your computer.
5.  Locate the **`dist`** folder inside your `vedelivery` project.
6.  **Drag and drop the `dist` folder** into that box on the Netlify website.
7.  Netlify will upload it instantly and give you a live URL (e.g., `https://vega-delivery-randomname.netlify.app`).

---

## 📱 Part 2: Android Play Store Deployment

To publish on the Play Store, you need a **Google Play Console** account ($25 one-time fee) and a **Signed App Bundle (.aab)**.

### Step 1: Prepare the Graphics
You will need these images for the store listing:
*   **App Icon**: 512x512 PNG.
*   **Feature Graphic**: 1024x500 PNG/JPG.
*   **Phone Screenshots**: At least 2 screenshots of your app.

### Step 2: Generate Signed App Bundle (in Android Studio)
You cannot use the debug APK for the store. You must create a signed **Release Bundle**.

1.  Open **Android Studio**.
2.  Open your `android` project folder.
3.  Go to menu: **Build** > **Generate Signed Bundle / APK**.
4.  Select **Android App Bundle** (not APK) and click **Next**.
5.  **Key Store Path**:
    *   Click **Create new...**.
    *   Choose a location to save your "keystore" file (keep this safe! If you lose it, you can't update your app).
    *   Set a password (e.g., `password123`).
    *   Fill in the "Key" alias (e.g., `key0`) and password.
    *   Fill in "First and Last Name" (e.g., `Vega Admin`).
    *   Click **OK**.
6.  Click **Next**.
7.  Select **release** build variant.
8.  Click **Create**.

Android Studio will build the file. When finished, a popup will say "Generate Signed Bundle successful". Click **locate**.
The file will be named **`app-release.aab`**. configuration.

### Step 3: Upload to Google Play Console
1.  Go to [Google Play Console](https://play.google.com/console).
2.  Click **Create App**.
3.  Enter App Name: "Vega Delivery".
4.  Select **App** (not Game) and **Free**.
5.  Accept declarations and create.
6.  **Upload Bundle**:
    *   Go to **Testing > Internal testing** (for a test run) or **Production** (for live).
    *   Click **Create new release**.
    *   Upload the **`app-release.aab`** file you generated in Step 2.
7.  **Complete Store Listing**:
    *   Go to **Dashboard** and follow the steps to fill in description, upload screenshots, set age rating, etc.
8.  **Review**: Once everything is green, click **Start Rollout to Production**.

Google usually takes 1-3 days to review and publish your app.
