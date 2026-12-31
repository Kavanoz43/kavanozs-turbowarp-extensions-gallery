(function(Scratch) {
    'use strict';

    // Ensure the extension runs unsandboxed
    if (!Scratch.extensions.unsandboxed) {
        throw new Error('This extension must run unsandboxed.');
    }

    const vm = Scratch.vm;
    const renderer = vm.renderer;

    class StageScreenshot {
        getInfo() {
            return {
                id: 'stagescreenshot',
                name: 'Stage Screenshot',
                color1: '#4C97FF',
                color2: '#3373CC',
                blocks: [
                    {
                        opcode: 'downloadScreenshot',
                        blockType: Scratch.BlockType.COMMAND,
                        text: 'download stage screenshot as [FILE_NAME]',
                        arguments: {
                            FILE_NAME: {
                                type: Scratch.ArgumentType.STRING,
                                defaultValue: 'screenshot'
                            }
                        }
                    },
                    {
                        opcode: 'getDataUrl',
                        blockType: Scratch.BlockType.REPORTER,
                        text: 'stage screenshot Data URL'
                    }
                ]
            };
        }

        // Helper function that renders the stage and generates a Data URL (Base64 PNG)
        _captureScreenshot() {
            return new Promise((resolve) => {
                // requestSnapshot ensures the current frame of the stage is captured before clearing
                renderer.requestSnapshot((dataURI) => {
                    resolve(dataURI);
                });

                // Draw the stage once to trigger capture even if there are no changes
                renderer.draw();
            });
        }

        async downloadScreenshot(args) {
            const dataURI = await this._captureScreenshot();
            let fileName = Scratch.Cast.toString(args.FILE_NAME).trim();

            if (!fileName) {
                fileName = 'screenshot';
            }

            if (!fileName.toLowerCase().endsWith('.png')) {
                fileName += '.png';
            }

            // Trigger the download
            const link = document.createElement('a');
            link.href = dataURI;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }

        async getDataUrl() {
            return await this._captureScreenshot();
        }
    }

    Scratch.extensions.register(new StageScreenshot());
})(Scratch);
