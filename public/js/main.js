document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('properties-container');
    const sentinel = document.getElementById('scroll-sentinel');
    const spinner = document.getElementById('loading-spinner');

    if (!container || !sentinel) return;

    let page = 1;
    let isLoading = false;
    let hasMore = sentinel.dataset.hasMore === 'true';

    // Build a property card HTML matching views/index.html
    function renderPropertyCard(property) {
        const badgeClass = property.isRented ? 'bg-danger' : 'bg-success';
        const imageTag = property.image
            ? `<img class="card-img-top" src="/uploads/${property.image}" alt="${property.title}" />`
            : '';

        return `
            <div class="col mb-5">
                <div class="card h-100">
                    <div class="badge ${badgeClass} text-white position-absolute top-0 end-0 m-2">${property.status}</div>
                    ${imageTag}
                    <div class="card-body p-4 text-center">
                        <p class="text-uppercase text-primary small fw-bold mb-1">${property.category}</p>
                        <h5 class="fw-bolder">${property.title}</h5>
                        <p class="text-muted mb-1">${property.location}</p>
                        <div class="small mb-2">${property.bedrooms} Bedrooms &bull; ${property.area} m<sup>2</sup></div>
                        <span class="fw-bold">${property.price} euros/month</span>
                    </div>
                    <div class="card-footer p-4 pt-0 border-top-0 bg-transparent text-center">
                        <a class="btn btn-outline-dark mt-auto" href="/property/${property._id}">View Details</a>
                    </div>
                </div>
            </div>
        `;
    }

    // Fetch next page from /api/properties keeping active filters (Topic 4.2 - fetch & JSON)
    async function loadMoreProperties() {
        if (isLoading || !hasMore) return;
        isLoading = true;
        spinner.classList.remove('d-none');

        try {
            const nextPage = page + 1;
            const params = new URLSearchParams({
                page: nextPage,
                search: container.dataset.search || '',
                type: container.dataset.type || ''
            });

            const response = await fetch(`/api/properties?${params}`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'An error occurred while loading more properties.');
            }

            // Insert new cards at the end of the grid without reloading
            data.properties.forEach((property) => {
                container.insertAdjacentHTML('beforeend', renderPropertyCard(property));
            });

            page = nextPage;
            hasMore = data.hasMore;
        } catch (err) {
            console.error('Error loading properties:', err);
            showErrorModal(err.message || 'An error occurred while loading more properties.');
        } finally {
            isLoading = false;
            spinner.classList.add('d-none');
        }
    }

    // Trigger load when user scrolls near the bottom of the page
    window.addEventListener('scroll', () => {
        if (window.innerHeight + window.scrollY >= document.documentElement.offsetHeight - 200) {
            loadMoreProperties();
        }
    });
});