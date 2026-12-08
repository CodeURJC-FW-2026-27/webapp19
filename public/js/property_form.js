document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('imageDropZone');
    const fileInput = document.getElementById('propertyImage');
    const previewContainer = document.getElementById('imagePreviewContainer');
    const previewImage = document.getElementById('imagePreview');
    const feedback = document.getElementById('propertyImageFeedback');

    if (!dropZone || !fileInput || !previewContainer || !previewImage) {
        return;
    }

    // Open the native file explorer when clicking on the drop zone
    dropZone.addEventListener('click', () => {
        fileInput.click();
    });

    // Accessibility: open file explorer with Enter or Space key
    dropZone.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            fileInput.click();
        }
    });

    // Read selected image with FileReader and show instant preview in the DOM
    function previewSelectedImage(file) {
        if (!file) {
            return;
        }

        if (!file.type.startsWith('image/')) {
            fileInput.value = '';
            fileInput.classList.add('is-invalid');
            if (feedback) {
                feedback.textContent = 'Please select a valid image file (JPG, PNG, WEBP).';
            }
            return;
        }

        fileInput.classList.remove('is-invalid');

        const reader = new FileReader();
        reader.onload = (event) => {
            previewImage.src = event.target.result;
            previewContainer.classList.remove('d-none');
        };
        reader.readAsDataURL(file);
    }

    // Listen to file selection from the file explorer
    fileInput.addEventListener('change', () => {
        const selectedFile = fileInput.files[0];
        previewSelectedImage(selectedFile);
    });
});