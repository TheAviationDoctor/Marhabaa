# Bonjourr
A multi-browser lightweight replica of the Bonjourr Safari extension.

## Motivation
The [Bonjourr extension]([url](https://github.com/victrme/Bonjourr)) has been [deprecated]([url](https://ko-fi.com/post/On-why-we-wont-be-renewing-our-Apple-Developer-ac-W7W31WQTJ5)). I was looking for a 1:1 replacement for a customizable homepage not just in Safari, but across other browsers, too. Hence this project.

## Functional specifications
Replicates the key features of Bonjourr:
- Displays a peaceful, non-intrusive background image from Unsplash. The image rotates and is picked based on time of day.
- Greets the user based on time of day (Good morning, Good afternoon, Good evening).
- Displays basic weather and temperature at the user's location.
- Displays a search row that links to a search provider of choice, with a picklist (by default: DuckDuckGo).
- Displays user's favorite bookmarks with their large favicon, sorted alphabetically in rows.

## Technical specifications
The whole package must be one self-contained index.html file that the browser can read when opening a new tab.
