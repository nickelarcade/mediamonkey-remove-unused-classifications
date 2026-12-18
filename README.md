# Remove Unused Classifications

A MediaMonkey 2024 add-on for reviewing and removing unused Tempo, Mood, Occasion, and Quality choices from the library.

## Install and use

Install `RemoveUnusedClassifications-1.1.1.mmip` through **Tools > Addons > Add**, then restart MediaMonkey. Open **File > Remove Unused Classifications**, below **Manage database**. Select the values to remove and confirm. The window closes after a successful cleanup. Nothing is selected initially. The list includes unused built-in choices, so keep any that you want to use later.

The add-on checks the entire library and rechecks each value for track use when deleting. It removes database list entries, not media files or track tags. If a dropdown still shows a removed value, restart MediaMonkey. Back up your library before performing database maintenance.

Designed for MediaMonkey 2024.2.2 and later. This add-on is independent of MediaMonkey's own Remove unused Attributes scan setting.

![Find it in the file menu](menu.png)

![Sample view of the interface](panel.png)

## Build

Create a ZIP archive containing `info.json`, `actions_add.js`, and the `dialogs` directory at its root; rename the archive with the `.mmip` extension. The add-on ID remains the same as the earlier Remove Unused Attributes package to support upgrades.

## Credits and license

Inspired by Bex's Remove Unused Genres/Classification for MediaMonkey 3/4. This implementation was newly written for MediaMonkey 2024. Licensed under the MIT License; see [LICENSE](LICENSE).
