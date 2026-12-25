# Install Phone View on an iPhone

Phone View makes Ikariam fit the iPhone screen. It runs in Safari through a free app called Userscripts. Setup takes about five minutes, and you only do it once.

You need iOS 15.1 or later and Safari. It does not work in Chrome or other browsers on the iPhone. The steps were checked against Apple's iOS 27 guide in December 2026; on older versions some buttons look a little different.

The pictures are not photos of a real iPhone. Each one says whether it is an illustration or was drawn from the app's own code.

## 1. Get the Userscripts app

Install [Userscripts](https://apps.apple.com/app/userscripts/id1463298887) from the App Store. It is free and [open source](https://github.com/quoid/userscripts).

<img src="images/iphone-1-app-store.png" width="400" alt="Illustration: the Userscripts app in the App Store with the Get button marked">

## 2. Open the app once

Open Userscripts so it can set up its folder. You don't have to change anything there.

<img src="images/iphone-2-open-app.png" width="400" alt="The Userscripts app showing its current directory, Userscripts App Documents">

## 3. Turn it on for Safari

1. Open **Settings > Apps > Safari > Extensions** and tap **Userscripts**. On iOS 17 and older it is **Settings > Safari > Extensions**.
2. Turn on **Allow Extension**.
3. Further down, under **Permissions**, tap **Other Websites** and choose **Allow**. If it stays on **Ask**, Phone View can't start by itself.

<img src="images/iphone-3-safari-settings.png" width="400" alt="Illustration: Allow Extension turned on, and Other Websites set to Allow">

If you would rather not allow every website, leave **Other Websites** on **Ask** and allow only the game's address when Safari asks.

## 4. Install Phone View

1. Open this link **in Safari**: [ikariam-phone-view.user.js](https://raw.githubusercontent.com/ReinisKrumins/ikariam-tools/main/phone-view/ikariam-phone-view.user.js). You will see a page of code, which is right.
2. Tap the page button on the left of the address bar (**aA** on older iOS), then **Userscripts**.
3. Tap **Tap to install**, then **Install**.

<img src="images/iphone-4-install-script.png" width="400" alt="The page button, Userscripts in the menu, Tap to install, and the Install button">

## 5. Open the game

Log in at [lobby.ikariam.gameforge.com](https://lobby.ikariam.gameforge.com/) in Safari and enter your world. The lobby itself looks the same as before; the new bars appear inside the game. If they don't, reload the page.

<img src="images/iphone-5-result.png" width="640" alt="Phone View on a sample page: the city view, and the More menu with the version at the bottom">

- Drag the map with one finger and zoom with two.
- **Aa** in a game window changes the text size.
- **More > Switch to desktop view** brings back the normal page.

## 6. Put the game on your Home Screen (optional)

This gives you an icon that opens Ikariam with one tap.

**1.** Open [lobby.ikariam.gameforge.com](https://lobby.ikariam.gameforge.com/) in Safari. Save this page and not your city, because a saved game page may stop working when you are logged out. Tap **•••**, then **Share**. In some Safari layouts and on older iOS, the Share button is directly in the toolbar.

<img src="images/iphone-6a-share.png" width="340" alt="Illustration: the lobby page in Safari with the three dots and Share marked">

**2.** Scroll down the list and tap **Add to Home Screen**.

<img src="images/iphone-6b-add-to-home-screen.png" width="340" alt="Illustration: the share list with Add to Home Screen marked">

**3.** Switch **Open as Web App** off, name it Ikariam and tap **Add**. Older iOS versions may not show the switch; then just tap **Add**.

<img src="images/iphone-6c-web-app-off.png" width="340" alt="Illustration: Open as Web App switched off, and the Add button">

**4.** Tap the new icon on your Home Screen and log in.

<img src="images/iphone-6d-icon.png" width="340" alt="Illustration: the Ikariam icon on the Home Screen">

**Open as Web App must be off.** A web app opens outside normal Safari, where Userscripts doesn't run, so you would get the game without Phone View.

The icon opens your default browser. If that isn't Safari, change it in **Settings > Apps > Safari > Default Browser App**.

## Update to a new version

Updates don't install by themselves, and Userscripts doesn't tell you about them. To check for one:

1. Tap the page button in Safari, then **Userscripts**.
2. Tap the cloud button at the top, then **Check Updates**.
3. If Phone View is listed, tap **Update**, then reload the game.

The version is at the bottom of **More**. If it is 1.6.0 or older, update once by opening the link from step 4 and tapping **Tap to re-install**. After that, the steps above work.

## If it doesn't work

| Problem | What to do |
| --- | --- |
| The game looks the same as before | Reload the page. Then check step 3, especially **Other Websites**. |
| Userscripts is not in the menu | **Allow Extension** is off (step 3), or you are in a private tab. |
| It works in Safari but not from the Home Screen icon | Delete the icon and add it again with **Open as Web App** off (step 6). |
| No "Tap to install" | Check that the code page is open in Safari, then tap the round arrow in the Userscripts window. |
| A red bar says an old copy is running | In the **Files** app, open **On My iPhone > Userscripts** and delete the older Phone View file. |

**Without the install button:** save `ikariam-phone-view.user.js` in **Files > On My iPhone > Userscripts**, open the Userscripts window in Safari once, and reload the game. If you later use the install button, delete that file first so you don't have two copies.

**Remove it:** delete the Phone View file from the same folder, or delete the Userscripts app.

---

Pictures 1, 2 and 4 show the icon or screens of Userscripts, © Justin Wasack, [GPL-3.0](https://github.com/quoid/userscripts/blob/main/LICENSE).
