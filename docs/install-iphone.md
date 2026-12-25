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

Phone View only runs in Safari, so the icon has to open Safari. Use the Shortcuts app for this, because the usual ways can go wrong:

- A normal link or bookmark opens in your default browser. If that is Brave, Chrome or another browser, you get the game without Phone View.
- An icon made with Safari's own **Add to Home Screen** can open as a web app, where Userscripts doesn't run.

**1.** Open the **Shortcuts** app, which comes with the iPhone, and tap **+**.

<img src="images/iphone-6a-new-shortcut.png" width="340" alt="Illustration: the Shortcuts app with the plus button marked">

**2.** Tap the name **New Shortcut**, then **Rename**, and type Ikariam.

<img src="images/iphone-6b-name.png" width="340" alt="Illustration: the name menu with Rename marked">

**3.** Tap **Add Action**, search for **Open URLs** and tap it.

<img src="images/iphone-6c-open-urls.png" width="340" alt="Illustration: Add Action, the search box and the Open URLs action">

**4.** Tap the blue field, enter the address below and tap **Done**. The `x-safari-` at the start makes it open Safari even if another browser is your default.

```
x-safari-https://lobby.ikariam.gameforge.com/
```

<img src="images/iphone-6d-address.png" width="340" alt="Illustration: the Open URLs action with the lobby address, and Done">

**5.** Back in the list, tap **•••** on the shortcut, then **ⓘ**. On some iOS versions you tap the shortcut's name at the top instead.

<img src="images/iphone-6e-details.png" width="340" alt="Illustration: the three dots on the shortcut, then the info button">

**6.** Tap **Add to Home Screen**, then **Add**. You can tap the picture first to choose your own icon.

<img src="images/iphone-6f-add-to-home-screen.png" width="340" alt="Illustration: Add to Home Screen, then Add">

**7.** Tap the new icon on your Home Screen. The game opens in Safari. The first time, the iPhone may ask for permission; allow it.

<img src="images/iphone-6g-icon.png" width="340" alt="Illustration: the Ikariam icon on the Home Screen">

**If the shortcut gives an error:** Apple doesn't document the `x-safari-` address. People report that it works on iOS 15, 17, 18 and 26, but not on iOS 16. If it fails on your iPhone, use `https://lobby.ikariam.gameforge.com/` in the shortcut and make Safari the default browser in Safari's settings.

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
| It works in Safari but not from the Home Screen icon | If the icon was made with Safari's **Add to Home Screen**, delete it and make one with the Shortcuts app (step 6). If the game opens in another browser, check that the address in the shortcut starts with `x-safari-`. |
| No "Tap to install" | Check that the code page is open in Safari, then tap the round arrow in the Userscripts window. |
| A red bar says an old copy is running | In the **Files** app, open **On My iPhone > Userscripts** and delete the older Phone View file. |

**Without the install button:** save `ikariam-phone-view.user.js` in **Files > On My iPhone > Userscripts**, open the Userscripts window in Safari once, and reload the game. If you later use the install button, delete that file first so you don't have two copies.

**Remove it:** delete the Phone View file from the same folder, or delete the Userscripts app.

---

Pictures 1, 2 and 4 show the icon or screens of Userscripts, © Justin Wasack, [GPL-3.0](https://github.com/quoid/userscripts/blob/main/LICENSE).
