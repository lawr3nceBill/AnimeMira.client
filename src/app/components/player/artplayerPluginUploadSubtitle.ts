import type Artplayer from "artplayer";

export default function artplayerPluginUploadSubtitle() {
  return (art: Artplayer) => {
    const uploadSubtitle = () => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".srt,.vtt,.ass";
      input.style.display = "none";

      input.onchange = (event) => {
        const target = event.target as HTMLInputElement;
        const file = target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target?.result as string;
          const url = URL.createObjectURL(
            new Blob([content], { type: "text/vtt" })
          );

          art.subtitle.switch(url, {
            name: file.name,
          });

          art.notice.show = `Subtitle loaded: ${file.name}`;
        };

        reader.readAsText(file);
      };

      input.click();
    };

    // Add control button - ensure it's added and visible on desktop
    const addUploadButton = () => {
      try {
        art.controls.add({
          name: "upload-subtitle",
          position: "right",
          html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M9 16h6v-6h4l-7-7-7 7h4v6zm-4 2h14v2H5v-2z"/></svg>`,
          tooltip: "Upload Subtitle",
          click: uploadSubtitle,
        });

        // Ensure the button is visible after adding
        setTimeout(() => {
          const uploadBtn = document.querySelector('[data-name="upload-subtitle"]') as HTMLElement;
          if (uploadBtn) {
            uploadBtn.style.display = "flex";
            uploadBtn.style.opacity = "1";
            uploadBtn.style.visibility = "visible";
          }
        }, 100);
      } catch (e) {
        console.error("Failed to add upload subtitle button:", e);
      }
    };

    // Add button when ready
    art.on("ready", addUploadButton);

    return {
      name: "artplayerPluginUploadSubtitle",
    };
  };
}
