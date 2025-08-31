# QR Code Generator - Bulk

A simple, modern web application for generating multiple QR codes at once and downloading them as a ZIP file.

## Features

- **Bulk Generation**: Generate multiple QR codes at once by entering codes one per line
- **Customizable Title**: Add a custom title that appears below each QR code
- **Adjustable Dimensions**: Control the width, height, and QR code size
- **Professional Layout**: Each QR code image includes:
  - White background
  - QR code centered at the top
  - Custom title below the QR code
  - The actual code text below the title
- **ZIP Download**: All generated QR codes are packaged into a ZIP file for easy download
- **Preview**: See a preview of the first 10 generated QR codes
- **Responsive Design**: Works on desktop and mobile devices

## How to Use

1. **Open the Application**: Open `index.html` in your web browser
2. **Configure Settings** (left panel):
   - Enter a title for your QR codes
   - Set the image width and height (in pixels)
   - Set the QR code size (in pixels)
3. **Enter Your Codes** (right panel):
   - Type or paste your codes in the text area
   - Each code should be on a separate line
   - Can be URLs, text, phone numbers, etc.
4. **Generate**: Click "Generate QR Codes"
5. **Download**: The ZIP file will automatically download to your browser's download folder

## Example Input

```
https://example.com
Hello World!
Contact: +1-555-0123
Product Code: ABC123
mailto:contact@example.com
```

## File Structure

```
qr-gen-lite/
├── index.html      # Main HTML file
├── style.css       # Styling
├── script.js       # JavaScript functionality
└── README.md       # This file
```

## Technical Details

- Uses the `qrcode` library for QR code generation
- Uses `JSZip` for creating ZIP files
- Uses `FileSaver.js` for downloading files
- Pure HTML5 Canvas for image composition
- No server required - runs entirely in the browser

## Browser Compatibility

Works in all modern browsers that support:
- HTML5 Canvas
- ES6 JavaScript features
- File download APIs

## License

This project is open source and available under the MIT License.
