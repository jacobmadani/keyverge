document.addEventListener('DOMContentLoaded', function() {
    const searchBar = document.getElementById('search-bar');
    const stickyPoint = window.innerHeight * 0.9;
    window.addEventListener('scroll', function() {
        if (window.scrollY > stickyPoint) {
            searchBar.classList.add('sticky-top');
        } else {
            searchBar.classList.remove('sticky-top');
        }
    });

    const listingsGrid = document.querySelector('.listings-grid');
    // MODIFIED: Select the 'Buy'/'Rent' links instead of the old buttons
    const filterLinks = document.querySelectorAll('.search-options a');
    let allProperties = [];

    async function fetchProperties() {
        try {
            const response = await fetch('https://mohammad-elfar-testing.s3.eu-central-1.amazonaws.com/properties.json');
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            const data = await response.json();
            allProperties = data.properties;
            // Initially display 'For Sale' properties since 'Buy' is active by default
            displayProperties(allProperties.filter(prop => prop.is_for_sale));
        } catch (error) {
            console.error("Could not fetch properties:", error);
            if(listingsGrid) {
                listingsGrid.innerHTML = "<p>Sorry, properties could not be loaded.</p>";
            }
        }
    }

    function displayProperties(propertiesToDisplay) {
        if (!listingsGrid) return; 
        listingsGrid.innerHTML = '';

        propertiesToDisplay.forEach(property => {
            const primaryPhoto = property.photos.find(p => p.role === 'primary')?.url || property.photos[0]?.url;
            const priceLabel = property.is_for_rent ? `/ month` : '';

            const cardHTML = `
                <article class="property-card">
                    <div class="card-image-container">
                        <img src="${primaryPhoto}" alt="Photo of ${property.city} property">
                        <div class="card-stats">
                            <div class="stat-item"><i class="bi bi-rulers"></i> ${property.space}</div>
                            <div class="stat-item"><i class="bi bi-droplet-half"></i> ${property.bathrooms}</div>
                            <div class="stat-item"><i class="bi bi-building"></i> ${property.bedrooms}</div>
                            <div class="stat-item"><i class="bi bi-p-circle"></i> ${property.parking_count}</div>
                        </div>
                    </div>
                    <div class="card-info">
                        <h3>${property.city}, ${property.country}</h3>
                        <p class="price">$${property.price.toLocaleString('en-US')}${priceLabel}</p>
                    </div>
                </article>
            `;
            listingsGrid.innerHTML += cardHTML;
        });
    }

    // MODIFIED: Add click listeners to the new 'Buy'/'Rent' filter links
    filterLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault(); // Prevent the link from navigating

            // Toggle the 'active' class on the clicked link
            filterLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            const filterType = link.dataset.filter;
            let filteredProperties;
            
            if (filterType === 'sale') {
                filteredProperties = allProperties.filter(prop => prop.is_for_sale);
            } else if (filterType === 'rent') {
                filteredProperties = allProperties.filter(prop => prop.is_for_rent);
            } else { // Fallback to all, though there's no button for it now
                filteredProperties = allProperties;
            }

            displayProperties(filteredProperties);
        });
    });

    fetchProperties();
});