# parcel-reporter-multiple-static-file-copier

[![npm version](https://img.shields.io/npm/v/parcel-reporter-multiple-static-file-copier.svg?style=flat)](https://www.npmjs.com/package/parcel-reporter-multiple-static-file-copier)

A [Parcel 2](https://parceljs.org) reporter that **copies multiple files and folders to the destinations you choose** after every **successful** build (`buildSuccess` event).

Inspired by [parcel-plugin-static-files-copy](https://github.com/elwin013/parcel-plugin-static-files-copy).

## Install

```bash
npm install --save-dev parcel-reporter-multiple-static-file-copier
```

Requires Node.js 20 or later and Parcel 2.

## Usage

Add the reporter to your `.parcelrc`. The `"..."` keeps Parcel's default reporters:

```json
{
  "extends": "@parcel/config-default",
  "reporters": ["...", "parcel-reporter-multiple-static-file-copier"]
}
```

Then list what to copy under `multipleStaticFileCopier` in your `package.json`. Each entry takes:

| Property      | Description                                          | Example                        |
| ------------- | ---------------------------------------------------- | ------------------------------ |
| `origin`      | File or folder to copy, relative to the project root | `node_modules/@package/public` |
| `destination` | Where to copy it, relative to the project root       | `dist/public`                  |

Folders are copied recursively and existing files at the destination are overwritten.

## Example

Copy the `public` folder into `dist/public` and a single `robots.txt` into `dist`:

```json
{
  "multipleStaticFileCopier": [
    { "origin": "public", "destination": "dist/public" },
    { "origin": "static/robots.txt", "destination": "dist/robots.txt" }
  ]
}
```

A missing or malformed config, or a failed copy, is reported as an error in Parcel's output; the remaining entries are still copied.

## Development

```bash
npm install
npm test
```

## Todo

- [ ] Configurable event type.
