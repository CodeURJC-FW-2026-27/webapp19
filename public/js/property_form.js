document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('imageDropZone');
    const fileInput = document.getElementById('propertyImage');
    const previewContainer = document.getElementById('imagePreviewContainer');
    const previewImage = document.getElementById('imagePreview');
    const removeImageBtn = document.getElementById('removeImageBtn');
    const removeImageFlag = document.getElementById('removeImageFlag');
    const feedback = document.getElementById('propertyImageFeedback');

    const propertyForm = document.getElementById('propertyForm');
    const titleInput = document.getElementById('propertyTitle');
    const titleFeedback = document.getElementById('propertyTitleFeedback');
    let titleCheckTimer = null;
    let isTitleUnique = true;
    const categorySelect = document.getElementById('propertyCategory');
    const statusSelect = document.getElementById('propertyStatus');
    const priceInput = document.getElementById('propertyPrice');
    const locationInput = document.getElementById('propertyLocation');
    const descriptionInput = document.getElementById('propertyDescription');
    const bedroomsInput = document.getElementById('propertyBedrooms');
    const areaInput = document.getElementById('propertyArea');

    if (!dropZone || !fileInput || !previewContainer || !previewImage) {
        return;
    }

    // The file input is hidden, so its state is also shown on the border of the drop zone
    function updateDropZoneBorder() {
        const isValid = fileInput.checkValidity();
        dropZone.classList.toggle('border-danger', !isValid);
        dropZone.classList.toggle('border-secondary', isValid);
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
            fileInput.classList.toggle('is-invalid', !fileInput.checkValidity());
            fileInput.classList.remove('is-valid');
            fileInput.classList.add('is-invalid');
            dropZone.classList.add('border-danger');
            dropZone.classList.remove('border-secondary');
            if (feedback) {
                feedback.textContent = 'Please select a valid image file (JPG, PNG, WEBP).';
            }
            return;
        }

        fileInput.classList.toggle('is-invalid', !fileInput.checkValidity());
        fileInput.classList.remove('is-invalid');
        dropZone.classList.remove('border-danger');
        dropZone.classList.add('border-secondary');

        if (removeImageFlag) {
            removeImageFlag.value = 'false';
        }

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


    //Highlight dorp zone when dragging a file over it
    dropZone.addEventListener('dragover', (event) => {
        event.preventDefault();
        dropZone.classList.add('drag-over');
    });

    //Remove highlight when dragging leaves the drop zone
    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    //Handle file dropped onto the drop zone
    dropZone.addEventListener('drop', (event) => {
        event.preventDefault();
        dropZone.classList.remove('drag-over');

        const droppedFiles = event.dataTransfer.files;
        if (droppedFiles && droppedFiles.length > 0) {
            const dataTransfer = new DataTransfer();
            dataTransfer.items.add(droppedFiles[0]);
            fileInput.files = dataTransfer.files;
            previewSelectedImage(droppedFiles[0]);
        }
    });

    //Remove selected or existing image preview when clicking Remove button
    if (removeImageBtn) {
        removeImageBtn.addEventListener('click', () => {
            fileInput.value = '';
            previewImage.src = '';
            previewContainer.classList.add('d-none');
            if (removeImageFlag) {
                removeImageFlag.value = 'true';
            }
            // Required on create, optional on edit: the browser decides, Bootstrap shows the result
            fileInput.setCustomValidity('');
            fileInput.classList.toggle('is-invalid', !fileInput.checkValidity());
            updateDropZoneBorder();
        });
    }

    // Real-time title validation: not empty, starts with uppercase and not already in use
    function validateTitleFormat() {
        const value = titleInput.value.trim();
        let message = '';
        if (value.length === 0) {
            message = 'Address is required.';
        } else if (!/^[A-ZÁÉÍÓÚÜÑ]/.test(value)) {
            message = 'Address must start with an uppercase letter.';
        } else if (!isTitleUnique) {
            message = 'A property with this address already exists.';
        }
        if (titleFeedback) {
            titleFeedback.textContent = message;
        }
        titleInput.setCustomValidity(message);
        titleInput.classList.toggle('is-invalid', message !== '');
        titleInput.classList.toggle('is-valid', message === '');
    }

    titleInput.addEventListener('input', () => {
        clearTimeout(titleCheckTimer);
        titleCheckTimer = setTimeout(async () => {
            const title = titleInput.value.trim();
            isTitleUnique = true;
            if (title) {
                try {
                    const params = new URLSearchParams({ title, excludeId: titleInput.dataset.propertyId || '' });
                    const response = await fetch(`/api/properties/check-title?${params}`);
                    isTitleUnique = (await response.json()).available;
                } catch (err) {
                    isTitleUnique = true;
                }
            }
            validateTitleFormat();
        }, 300);
    });

    // Validate all fields before submitting to server
    propertyForm.addEventListener('submit', (event) => {
        propertyForm.classList.add('was-validated');
        updateDropZoneBorder();
        if (!propertyForm.checkValidity()) {
            event.preventDefault();
            event.stopImmediatePropagation();
            const firstInvalid = propertyForm.querySelector(':invalid');
            (firstInvalid === fileInput ? dropZone : firstInvalid).focus();
        }
    });
});