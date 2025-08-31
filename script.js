function qrGenerator() {
    return {
        settings: {
            type: 'text',
            baseUrl: '',
            title: 'QR Code',
            width: 300,
            height: 400,
            qrSize: 200,
            titleSize: 18,
            codeSize: 14,
            titleBold: true,
            codeBold: false,
            topMargin: 20,
            titleSpacing: 30,
            codeSpacing: 30
        },
        codes: '',
        isGenerating: false,
        status: {
            message: '',
            type: 'info'
        },
        previews: [],
        totalGenerated: 0,
        livePreview: null,

        showStatus(message, type = 'info') {
            this.status = { message, type };
        },

        hideStatus() {
            this.status = { message: '', type: 'info' };
        },

        // Create QR code using qrcode-generator library
        generateQRImage(text, size) {
            return new Promise((resolve) => {
                try {
                    // Create QR code
                    const qr = qrcode(0, 'M');
                    qr.addData(text);
                    qr.make();
                    
                    // Create canvas
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    
                    // Get QR code modules
                    const moduleCount = qr.getModuleCount();
                    const cellSize = Math.floor(size / moduleCount);
                    const qrActualSize = cellSize * moduleCount;
                    
                    canvas.width = qrActualSize;
                    canvas.height = qrActualSize;
                    
                    // Fill white background
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(0, 0, qrActualSize, qrActualSize);
                    
                    // Draw QR code
                    ctx.fillStyle = '#000000';
                    for (let row = 0; row < moduleCount; row++) {
                        for (let col = 0; col < moduleCount; col++) {
                            if (qr.isDark(row, col)) {
                                ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
                            }
                        }
                    }
                    
                    resolve(canvas.toDataURL('image/png'));
                } catch (error) {
                    console.error('Error generating QR code:', error);
                    resolve(null);
                }
            });
        },

        // Create complete image with QR code, title, and text
        async createCompleteImage(code, qrDataUrl, rawCode) {
            return new Promise((resolve) => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                
                canvas.width = parseInt(this.settings.width);
                canvas.height = parseInt(this.settings.height);
                
                // Fill white background
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, parseInt(this.settings.width), parseInt(this.settings.height));
                
                // Load QR code image
                const qrImg = new Image();
                qrImg.onload = () => {
                    try {
                        // Calculate positioning - ensure all values are numbers
                        const qrX = (parseInt(this.settings.width) - parseInt(this.settings.qrSize)) / 2;
                        const qrY = parseInt(this.settings.topMargin);
                        
                        // Draw QR code
                        ctx.drawImage(qrImg, qrX, qrY, parseInt(this.settings.qrSize), parseInt(this.settings.qrSize));
                        
                        // Debug: Log canvas and positioning info
                        console.log('Canvas dimensions:', this.settings.width, 'x', this.settings.height);
                        console.log('QR position:', qrX, qrY);
                        console.log('Title:', this.settings.title);
                        console.log('Raw code:', rawCode);
                        
                        // Configure text
                        ctx.fillStyle = '#000000';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'top';
                        
                        // Draw title
                        const titleY = qrY + parseInt(this.settings.qrSize) + parseInt(this.settings.titleSpacing);
                        console.log('Title Y position:', titleY, 'Canvas height:', this.settings.height);
                        
                        if (titleY < parseInt(this.settings.height)) {
                            const titleWeight = this.settings.titleBold ? 'bold' : 'normal';
                            ctx.font = `${titleWeight} ${parseInt(this.settings.titleSize)}px Arial, sans-serif`;
                            console.log('Title font:', ctx.font);
                            ctx.fillText(this.settings.title, parseInt(this.settings.width) / 2, titleY);
                            console.log('Title drawn at:', parseInt(this.settings.width) / 2, titleY);
                        }
                        
                        // Draw code text
                        const codeY = titleY + parseInt(this.settings.codeSpacing);
                        console.log('Code Y position:', codeY, 'Canvas height:', this.settings.height);
                        
                        if (codeY < parseInt(this.settings.height) && rawCode) {
                            const codeWeight = this.settings.codeBold ? 'bold' : 'normal';
                            ctx.font = `${codeWeight} ${parseInt(this.settings.codeSize)}px Arial, sans-serif`;
                            console.log('Code font:', ctx.font);
                            
                            // Simple text rendering without word wrapping for now
                            const maxLength = 50; // Character limit per line
                            if (rawCode.length <= maxLength) {
                                ctx.fillText(rawCode, parseInt(this.settings.width) / 2, codeY);
                                console.log('Code drawn (simple):', rawCode);
                            } else {
                                // Split long text into multiple lines
                                const lines = [];
                                for (let i = 0; i < rawCode.length; i += maxLength) {
                                    lines.push(rawCode.substring(i, i + maxLength));
                                }
                                
                                const lineHeight = parseInt(this.settings.codeSize) * 1.2;
                                for (let i = 0; i < lines.length; i++) {
                                    const lineY = codeY + (i * lineHeight);
                                    if (lineY < parseInt(this.settings.height)) {
                                        ctx.fillText(lines[i], parseInt(this.settings.width) / 2, lineY);
                                        console.log('Code line drawn:', lines[i], 'at Y:', lineY);
                                    }
                                }
                            }
                        }
                        
                        resolve(canvas.toDataURL('image/png'));
                    } catch (error) {
                        console.error('Error creating complete image:', error);
                        resolve(null);
                    }
                };
                qrImg.onerror = () => resolve(null);
                qrImg.src = qrDataUrl;
            });
        },

        // Convert data URL to blob
        dataURLToBlob(dataURL) {
            const arr = dataURL.split(',');
            const mime = arr[0].match(/:(.*?);/)[1];
            const bstr = atob(arr[1]);
            let n = bstr.length;
            const u8arr = new Uint8Array(n);
            
            while (n--) {
                u8arr[n] = bstr.charCodeAt(n);
            }
            
            return new Blob([u8arr], { type: mime });
        },

        // Download blob as file
        downloadBlob(blob, filename) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        },

        async generateQRCodes() {
            const codesList = this.codes.trim().split('\n').filter(code => code.trim() !== '');
            
            if (codesList.length === 0) {
                this.showStatus('Please enter at least one code to generate QR codes.', 'error');
                return;
            }

            // Validate base URL for link mode
            if (this.settings.type === 'link') {
                if (!this.settings.baseUrl.trim()) {
                    this.showStatus('Please enter a base URL for link mode.', 'error');
                    return;
                }
                
                // Ensure base URL ends with / if it doesn't already
                if (!this.settings.baseUrl.endsWith('/') && !this.settings.baseUrl.endsWith('=') && !this.settings.baseUrl.endsWith('?')) {
                    this.settings.baseUrl = this.settings.baseUrl + '/';
                }
            }

            this.isGenerating = true;
            this.previews = [];
            this.totalGenerated = 0;
            this.showStatus(`Generating ${codesList.length} QR codes...`, 'info');

            try {
                const zip = new JSZip();
                
                for (let i = 0; i < codesList.length; i++) {
                    const code = codesList[i].trim();
                    if (!code) continue;

                    this.showStatus(`Processing ${i + 1} of ${codesList.length}...`, 'info');

                    // Generate the actual QR code content based on type
                    let qrContent;
                    if (this.settings.type === 'link') {
                        qrContent = this.settings.baseUrl + code;
                    } else {
                        qrContent = code;
                    }

                    // Generate QR code
                    const qrDataUrl = await this.generateQRImage(qrContent, this.settings.qrSize, code);
                    
                    if (!qrDataUrl) {
                        console.error(`Failed to generate QR code for: ${code}`);
                        continue;
                    }

                    // Create complete image
                    const completeImageUrl = await this.createCompleteImage(qrContent, qrDataUrl, code);
                    
                    if (!completeImageUrl) {
                        console.error(`Failed to create complete image for: ${code}`);
                        continue;
                    }

                    // Convert to blob and add to zip
                    const imageBlob = this.dataURLToBlob(completeImageUrl);
                    
                    // Generate safe filename
                    const safeCode = code.replace(/[^a-z0-9]/gi, '_').substring(0, 50);
                    const filename = `qr_${i + 1}_${safeCode}.png`;
                    
                    zip.file(filename, imageBlob);

                    // Add to preview (limit to first 10)
                    if (i < 10) {
                        this.previews.push({
                            src: completeImageUrl,
                            code: this.settings.type === 'link' ? `${this.settings.baseUrl}${code}` : code,
                            filename: filename
                        });
                    }
                    
                    this.totalGenerated++;
                }

                if (this.totalGenerated === 0) {
                    this.showStatus('No QR codes were generated. Please check your input.', 'error');
                    return;
                }

                // Generate and download ZIP
                this.showStatus('Creating ZIP file...', 'info');
                const zipBlob = await zip.generateAsync({ type: 'blob' });
                
                // Download ZIP file
                const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
                const zipFilename = `qr_codes_${timestamp}.zip`;
                this.downloadBlob(zipBlob, zipFilename);

                this.showStatus(`Successfully generated ${this.totalGenerated} QR codes! ZIP file downloaded.`, 'success');

            } catch (error) {
                console.error('Error generating QR codes:', error);
                this.showStatus('Error generating QR codes. Please try again.', 'error');
            } finally {
                this.isGenerating = false;
            }
        },

        async generatePreview() {
            const sampleCode = this.codes.trim().split('\n')[0] || 'Sample Text';
            
            try {
                // Generate the actual QR code content based on type
                let qrContent;
                if (this.settings.type === 'link') {
                    if (!this.settings.baseUrl.trim()) {
                        this.showStatus('Please enter a base URL for preview.', 'error');
                        return;
                    }
                    let baseUrl = this.settings.baseUrl;
                    if (!baseUrl.endsWith('/') && !baseUrl.endsWith('=') && !baseUrl.endsWith('?')) {
                        baseUrl = baseUrl + '/';
                    }
                    qrContent = baseUrl + sampleCode;
                } else {
                    qrContent = sampleCode;
                }

                // Generate QR code
                const qrDataUrl = await this.generateQRImage(qrContent, this.settings.qrSize);
                
                if (!qrDataUrl) {
                    this.showStatus('Failed to generate preview QR code.', 'error');
                    return;
                }

                // Create complete image
                const completeImageUrl = await this.createCompleteImage(qrContent, qrDataUrl, sampleCode);
                
                if (completeImageUrl) {
                    this.livePreview = completeImageUrl;
                    this.hideStatus();
                } else {
                    this.showStatus('Failed to create preview image.', 'error');
                }
            } catch (error) {
                console.error('Error generating preview:', error);
                this.showStatus('Error generating preview. Please try again.', 'error');
            }
        }
    }
}