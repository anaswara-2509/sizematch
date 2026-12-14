# SizeMatch: one size, every brand

A small website that fixes a common shopping problem: the same person can be a Medium at one brand and an XL at another. Enter one measurement and SizeMatch shows the size to pick at Max, Zudio, Zara, Gucci and Prada.

## Features

- Clothing sizes for **men, women and kids**
- Shoe sizes for men, women and kids, shown in **EU, UK and US**
- Centimetres or inches
- Works on phone and desktop, with automatic dark mode
- Built with plain HTML, CSS and JavaScript (no frameworks, nothing to install)

## How to run

1. Download or clone this repository.
2. Open `index.html` in any browser.

## Put it online with GitHub Pages

1. Go to **Settings, then Pages** in your repository.
2. Under **Branch**, choose `main` and `/ (root)`, then click **Save**.
3. After about a minute, your live link appears on that page.

## Project files

| File | What it does |
| --- | --- |
| `index.html` | The structure of the page: banner, form, results area |
| `style.css` | Colours, layout, tape-measure banner, cards, dark mode |
| `script.js` | The size logic and the brand data |

## How the code works, step by step

1. **Brand data.** Each brand has a `shift`, the number of sizes it runs up or down compared with a universal size. Zudio, for example, runs one size up.
2. **Size lists.** Letter sizes (XS to XXL), Italian numbers (used by Gucci and Prada) and kids' age bands are stored in lists.
3. **Selections.** Two variables remember whether the user chose clothes or shoes, and men, women or kids.
4. **Buttons.** Click handlers update the selection and change the label text.
5. **Reading the input.** The number is read, converted from inches to cm if needed, and checked against sensible ranges.
6. **Clothes.** The measurement is matched to a universal size, then each brand's shift is applied to get its label.
7. **Shoes.** Foot length is turned into an EU size using `(length + 1.5) x 1.5`, shifted for each brand, then converted to UK and US.
8. **Display.** The results are written into the page as brand cards.

## Adding or changing a brand

Open `script.js` and edit the lists at the top. Copy one line, change the name, colour and `s` (shift) value, and save.

## Important note

The brand differences are approximate sample values, not official size charts. Always check each brand's own chart before buying.

## What I learned

- Structuring a page with HTML, CSS and JavaScript in separate files
- Handling user input and validating it
- Building a responsive layout with CSS grid and flexbox
- Turning a real-life problem into a simple tool
