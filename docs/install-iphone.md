# Install Phone View on an iPhone

Phone View makes Ikariam fit the iPhone screen. It runs in Safari through a free app called Userscripts. Setup takes about five minutes, and you only do it once.

You need iOS 15.1 or later and Safari. It does not work in Chrome or other browsers on the iPhone. The steps were checked against Apple's iOS 27 guide in December 2026; on older versions some buttons look a little different.

The pictures in step 6 are real iPhone screenshots with private details covered and the button to tap marked in red. The pictures in the other steps are not photos of a real iPhone; each one says whether it is an illustration or was drawn from the app's own code. The picture in step 5 shows real game pages in a computer's browser at iPhone size, with invented names and numbers.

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

<img src="images/iphone-5-result.png" width="800" alt="Phone View in the game: the city view, the warehouse window, and the More menu with the version at the bottom">

- Drag the map with one finger and zoom with two.
- **Aa** in a game window changes the text size.
- **More > Language** sets the language of the Phone View buttons. Without a choice they follow the game.
- **More > Switch to desktop view** brings back the normal page.

## 6. Put the game on your Home Screen (optional)

Phone View only runs in Safari, so the icon has to open Safari. Use the Shortcuts app for this, because the usual ways can go wrong:

- A normal link or bookmark opens in your default browser. If that is Brave, Chrome or another browser, you get the game without Phone View.
- An icon made with Safari's own **Add to Home Screen** can open as a web app, where Userscripts doesn't run.

**1.** Open the **Shortcuts** app, which comes with the iPhone, and tap **+**.

<img src="images/iphone-6-01-new.png" width="340" alt="All Shortcuts with the plus button marked">

**2.** Tap **Search Actions**.

<img src="images/iphone-6-02-search.png" width="340" alt="A new shortcut with Search Actions marked">

**3.** Type `Open URLs` and tap **Open URLs** in the results.

<img src="images/iphone-6-03-open-urls.png" width="340" alt="Search results with the Open URLs action marked">

**4.** Tap the blue **URL** field.

<img src="images/iphone-6-04-url-field.png" width="340" alt="The Open URLs action with the URL field marked">

**5.** Paste this address. It opens the lobby, where you pick your world:

```
x-safari-https://lobby.ikariam.gameforge.com/
```

The `x-safari-` at the start makes it open Safari even if another browser is your default.

<img src="images/iphone-6-07-paste.png" width="340" alt="The Open URLs action with the address filled in; the address is covered in this picture">

<details>
<summary>Use the address of another page instead, such as your world</summary>

Open the page in Safari, open the page menu and tap **Share**.

<img src="images/iphone-6-05-share.png" width="340" alt="The Safari menu with Share marked">

Tap **Copy**.

<img src="images/iphone-6-06-copy.png" width="340" alt="The share sheet with Copy marked">

Paste it into the **URL** field, then type `x-safari-` in front, so that it starts with `x-safari-https://`.

</details>

**6.** Tap the name **Open URLs** at the top, then **Rename**.

<img src="images/iphone-6-08-rename.png" width="340" alt="The name menu with Rename marked">

**7.** Type `Ikariam` and confirm.

<img src="images/iphone-6-09-name.png" width="340" alt="The name field with Ikariam typed in">

**8.** Tap the share button at the bottom.

<img src="images/iphone-6-10-share-button.png" width="340" alt="The toolbar at the bottom with the share button marked">

**9.** Tap **Add to Home Screen**.

<img src="images/iphone-6-11-add-to-home-screen.png" width="340" alt="The share sheet with Add to Home Screen marked">

**10.** Tap **Add**. If you want your own icon, pick a picture first with **Choose Photo**.

<img src="images/iphone-6-12-add.png" width="340" alt="The Home Screen page with Add marked">

**11.** Tap the new icon on your Home Screen. The game should open in Safari. The first time, the iPhone may ask for permission; allow it.

<img src="images/iphone-6-13-icon.png" width="340" alt="The Ikariam icon on the Home Screen">

**If the shortcut gives an error:** Apple doesn't document the `x-safari-` address. People report that it works on iOS 15, 17, 18 and 26, but not on iOS 16. If it fails on your iPhone, use `https://lobby.ikariam.gameforge.com/` in the shortcut and make Safari the default browser in Safari's settings.

## Update to a new version

When there is a new version, Phone View shows a small notice above the bottom buttons. Tap **How to update** to come to this page, or the cross to hide the notice until the next version. **More** also shows **How to update** while a newer version is out.

Updates don't install by themselves. To update, or to check without waiting for the notice:

1. Tap the page button in Safari, then **Userscripts**.
2. Tap the cloud button at the top, then **Check Updates**.
3. If Phone View is listed, tap **Update**, then reload the game.

The version is at the bottom of **More**, with the newest one on GitHub beside it. If it is 1.6.0 or older, update once by opening the link from step 4 and tapping **Tap to re-install**. After that, the steps above work. The notice comes with version 1.7.0, so on older versions you have to check by yourself once.

To find out about new versions, Phone View reads its own page on GitHub when you log in to a game world, when you open **More**, and once an hour while you play. It sends nothing about you or your cities. As with any web request, GitHub can see your internet address and which game server's page it came from. If GitHub can't be reached, no notice is shown, and the bottom of **More** says **GitHub: ?**.

## If it doesn't work

| Problem | What to do |
| --- | --- |
| The game looks the same as before | Reload the page. If that doesn't help, open the Userscripts window on the game page: tapping **Ikariam Phone View** there switches it on or off, so it's easy to switch off by accident. Switch it on and reload the game. Then check step 3, especially **Other Websites**. |
| Userscripts is not in the menu | **Allow Extension** is off (step 3), or you are in a private tab. |
| It works in Safari but not from the Home Screen icon | If the icon was made with Safari's **Add to Home Screen**, delete it and make one with the Shortcuts app (step 6). If the game opens in another browser, check that the address in the shortcut starts with `x-safari-`. |
| No "Tap to install" | Check that the code page is open in Safari, then tap the round arrow in the Userscripts window. |
| A red bar says an old copy is running | In the **Files** app, open **On My iPhone > Userscripts** and delete the older Phone View file. |

**Without the install button:** save `ikariam-phone-view.user.js` in **Files > On My iPhone > Userscripts**, open the Userscripts window in Safari once, and reload the game. If you later use the install button, delete that file first so you don't have two copies.

**Remove it:** delete the Phone View file from the same folder, or delete the Userscripts app.

---

Pictures 1, 2 and 4 show the icon or screens of Userscripts, © Justin Wasack, [GPL-3.0](https://github.com/quoid/userscripts/blob/main/LICENSE).
