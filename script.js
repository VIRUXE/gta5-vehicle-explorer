let masterData = [];
let displayedData = [];
let sortColumn = 'name';
let sortDirection = 1;
let currentView = 'list'; // 'list' or 'grid'

// DOM elements
const searchInput = document.getElementById('search-input');
const table = document.getElementById('vehicles-table');
const modal = document.getElementById('modal');
const closeModal = document.getElementById('close-modal');
const vehicleDetails = document.getElementById('vehicle-details');
const resultsCount = document.getElementById('results-count');
const totalVehicles = document.getElementById('total-vehicles');
const listView = document.getElementById('list-view');
const gridView = document.getElementById('grid-view');
const listViewSection = document.getElementById('list-view-section');
const gridViewSection = document.getElementById('grid-view-section');
const vehiclesGrid = document.getElementById('vehicles-grid');

function getDisplayedData() {
    const searchTerm = searchInput.value.toLowerCase();
    let data = masterData.filter(vehicle => {
        if (!searchTerm) return true;
        
        const searchableFields = [
            vehicle.DisplayName?.English || '',
            vehicle.ManufacturerDisplayName?.English || '',
            vehicle.Class || '',
            vehicle.Type || '',
            vehicle.Name || ''
        ];
        
        return searchableFields.some(field => 
            field.toLowerCase().includes(searchTerm)
        );
    });

    if (sortColumn) {
        data.sort((a, b) => {
            let aVal, bVal;
            switch (sortColumn) {
                case 'name':
                    aVal = a.DisplayName?.English ?? '';
                    bVal = b.DisplayName?.English ?? '';
                    return aVal.localeCompare(bVal) * sortDirection;
                case 'manufacturer':
                    aVal = a.ManufacturerDisplayName?.English ?? '';
                    bVal = b.ManufacturerDisplayName?.English ?? '';
                    return aVal.localeCompare(bVal) * sortDirection;
                case 'class':
                    aVal = a.Class ?? '';
                    bVal = b.Class ?? '';
                    return aVal.localeCompare(bVal) * sortDirection;
                case 'type':
                    aVal = a.Type ?? '';
                    bVal = b.Type ?? '';
                    return aVal.localeCompare(bVal) * sortDirection;
                case 'seats':
                    aVal = a.Seats ?? 0;
                    bVal = b.Seats ?? 0;
                    return (aVal - bVal) * sortDirection;
                case 'price':
                    aVal = a.Price === -1 ? Infinity : a.Price;
                    bVal = b.Price === -1 ? Infinity : b.Price;
                    return (aVal - bVal) * sortDirection;
                case 'maxSpeed':
                    aVal = a.MaxSpeed ?? 0;
                    bVal = b.MaxSpeed ?? 0;
                    return (aVal - bVal) * sortDirection;
                case 'acceleration':
                    aVal = a.Acceleration ?? 0;
                    bVal = b.Acceleration ?? 0;
                    return (aVal - bVal) * sortDirection;
            }
        });
    }
    return data;
}

function updateUI() {
    const data = getDisplayedData();
    displayedData = data;
    
    // Update results count
    resultsCount.textContent = `${data.length} results`;
    
    // Render current view
    if (currentView === 'list') {
        renderTable();
    } else {
        renderGrid();
    }
}

function switchView(view) {
    currentView = view;
    
    if (view === 'list') {
        listViewSection.classList.remove('hidden');
        gridViewSection.classList.add('hidden');
        listView.classList.add('bg-white', 'shadow-sm');
        listView.classList.remove('bg-transparent');
        gridView.classList.remove('bg-white', 'shadow-sm');
        gridView.classList.add('bg-transparent');
        renderTable();
    } else {
        listViewSection.classList.add('hidden');
        gridViewSection.classList.remove('hidden');
        gridView.classList.add('bg-white', 'shadow-sm');
        gridView.classList.remove('bg-transparent');
        listView.classList.remove('bg-white', 'shadow-sm');
        listView.classList.add('bg-transparent');
        renderGrid();
    }
}

function renderTable() {
    const data = displayedData;
    
    // Update table headers with sort indicators
    const headers = table.querySelectorAll('th[data-sort]');
    headers.forEach(header => {
        const sortIcon = header.querySelector('i[data-lucide]');
        const column = header.dataset.sort;
        
        header.classList.remove('bg-blue-50');
        
        if (sortIcon && column === sortColumn) {
            header.classList.add('bg-blue-50');
            sortIcon.setAttribute('data-lucide', sortDirection === 1 ? 'arrow-up' : 'arrow-down');
        } else if (sortIcon) {
            sortIcon.setAttribute('data-lucide', 'arrow-up-down');
        }
    });

    // Generate table body
    let tbodyHTML = '';
    
    if (data.length === 0) {
        tbodyHTML = `
            <tr>
                <td colspan="8" class="text-center py-12">
                    <div class="flex flex-col items-center space-y-4">
                        <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                            <i data-lucide="search" class="w-8 h-8 text-gray-400"></i>
                        </div>
                        <p class="text-gray-500 text-lg">No vehicles found</p>
                        <p class="text-gray-400 text-sm">Try adjusting your search terms</p>
                    </div>
                </td>
        </tr>
    `;
    } else {
        tbodyHTML = data.map((vehicle, index) => {
            const name = vehicle.DisplayName?.English ?? 'N/A';
            const manufacturer = vehicle.ManufacturerDisplayName?.English ?? 'N/A';
            const classType = vehicle.Class ?? 'N/A';
            const type = vehicle.Type ?? 'N/A';
            const seats = vehicle.Seats ?? 'N/A';
            const price = vehicle.Price === -1 ? 'N/A' : formatPrice(vehicle.Price);
            const maxSpeed = vehicle.MaxSpeed ? `${vehicle.MaxSpeed} mph` : 'N/A';
            const acceleration = vehicle.Acceleration ? `${vehicle.Acceleration}s` : 'N/A';
            
            return `
                <tr data-index="${index}" class="cursor-pointer hover:bg-gray-50 transition-colors group">
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="flex items-center">
                            <div class="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">${name}</div>
                        </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <div class="text-sm text-gray-900">${manufacturer}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            ${classType}
                        </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${type}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${seats}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${price}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${maxSpeed}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${acceleration}</td>
                </tr>
            `;
        }).join('');
    }

    table.querySelector('tbody').innerHTML = tbodyHTML;
    
    // Re-initialize Lucide icons
    lucide.createIcons();
}

function renderGrid() {
    const data = displayedData;
    
    if (data.length === 0) {
        vehiclesGrid.innerHTML = `
            <div class="col-span-full flex flex-col items-center space-y-4 py-12">
                <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                    <i data-lucide="search" class="w-8 h-8 text-gray-400"></i>
                </div>
                <p class="text-gray-500 text-lg">No vehicles found</p>
                <p class="text-gray-400 text-sm">Try adjusting your search terms</p>
            </div>
        `;
    } else {
        vehiclesGrid.innerHTML = data.map((vehicle, index) => {
            const name = vehicle.DisplayName?.English ?? 'N/A';
            const manufacturer = vehicle.ManufacturerDisplayName?.English ?? 'N/A';
            const classType = vehicle.Class ?? 'N/A';
            const type = vehicle.Type ?? 'N/A';
            const seats = vehicle.Seats ?? 'N/A';
            const price = vehicle.Price === -1 ? 'N/A' : formatPrice(vehicle.Price);
            const maxSpeed = vehicle.MaxSpeed ? `${vehicle.MaxSpeed} mph` : 'N/A';
            const imageUrl = `https://docs.fivem.net/vehicles/${vehicle.Name.toLowerCase()}.webp`;
            
            return `
                <div data-index="${index}" class="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer group overflow-hidden">
                    <div class="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden">
                        <img 
                            src="${imageUrl}" 
                            alt="${name}" 
                            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            onerror="this.src='https://placehold.co/200x100?text=Image+Not+Found'"
                        >
                        <div class="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div class="absolute bottom-2 left-2 right-2 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                            <div class="flex items-center justify-between text-white text-xs">
                                <span class="bg-black/50 px-2 py-1 rounded">${maxSpeed}</span>
                                <span class="bg-black/50 px-2 py-1 rounded">${seats} seats</span>
                            </div>
                        </div>
                    </div>
                    <div class="p-4">
                        <div class="flex items-center justify-between mb-2">
                            <h3 class="text-lg font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors">${name}</h3>
                            <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                ${classType}
                            </span>
                        </div>
                        <p class="text-sm text-gray-600 mb-2">${manufacturer}</p>
                        <div class="flex items-center justify-between text-sm text-gray-500">
                            <span>${type}</span>
                            <span class="font-semibold text-gray-900">${price}</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    // Re-initialize Lucide icons
    lucide.createIcons();
}

function formatPrice(price) {
    if (price === null || price === undefined || price === -1) return 'N/A';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0
    }).format(price);
}

function showLoading() {
    const loadingHTML = `
        <tr>
            <td colspan="8" class="text-center py-12">
                <div class="flex flex-col items-center space-y-4">
                    <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    <p class="text-gray-500 text-lg">Loading vehicles...</p>
                </div>
            </td>
        </tr>
    `;
    
    table.querySelector('tbody').innerHTML = loadingHTML;
    vehiclesGrid.innerHTML = `
        <div class="col-span-full flex flex-col items-center space-y-4 py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p class="text-gray-500 text-lg">Loading vehicles...</p>
        </div>
    `;
}

function showError(message) {
    const errorHTML = `
        <tr>
            <td colspan="8" class="text-center py-12">
                <div class="flex flex-col items-center space-y-4">
                    <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                        <i data-lucide="alert-triangle" class="w-8 h-8 text-red-500"></i>
                    </div>
                    <p class="text-red-600 text-lg font-semibold">Error loading data</p>
                    <p class="text-gray-500 text-sm">${message}</p>
                    <button onclick="location.reload()" class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
                        <i data-lucide="refresh-cw" class="w-4 h-4"></i>
                        <span>Try Again</span>
                    </button>
                </div>
            </td>
        </tr>
    `;
    
    table.querySelector('tbody').innerHTML = errorHTML;
    vehiclesGrid.innerHTML = `
        <div class="col-span-full flex flex-col items-center space-y-4 py-12">
            <div class="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                <i data-lucide="alert-triangle" class="w-8 h-8 text-red-500"></i>
            </div>
            <p class="text-red-600 text-lg font-semibold">Error loading data</p>
            <p class="text-gray-500 text-sm">${message}</p>
            <button onclick="location.reload()" class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
                <i data-lucide="refresh-cw" class="w-4 h-4"></i>
                <span>Try Again</span>
            </button>
        </div>
    `;
    
    // Re-initialize Lucide icons
    lucide.createIcons();
}

function formatVehicleFeatures(vehicle) {
    const features = [];
    
    if (vehicle.HasConvertibleRoof) features.push('Convertible Roof');
    if (vehicle.HasSirens) features.push('Sirens');
    if (vehicle.HasWeapons) features.push('Weapons');
    if (vehicle.ModKits && vehicle.ModKits.length > 0) features.push('Mod Kits Available');
    
    return features.length > 0 ? features : ['No special features'];
}

function createStatCard(icon, label, value, color = 'blue') {
    return `
        <div class="bg-gradient-to-r from-${color}-50 to-${color}-100 rounded-xl p-4 text-center">
            <div class="inline-flex items-center justify-center w-10 h-10 bg-${color}-500 text-white rounded-full mb-2">
                <i data-lucide="${icon}" class="w-5 h-5"></i>
            </div>
            <div class="text-xs text-${color}-600 font-medium uppercase tracking-wide">${label}</div>
            <div class="text-lg font-bold text-${color}-900">${value}</div>
        </div>
    `;
}

function showModal(vehicle) {
    const imageUrl = `https://docs.fivem.net/vehicles/${vehicle.Name.toLowerCase()}.webp`;
    const vehicleName = vehicle.DisplayName?.English || vehicle.Name || 'Unknown Vehicle';
    const manufacturer = vehicle.ManufacturerDisplayName?.English || 'Unknown Manufacturer';
    
    // Enhanced modal title
    document.getElementById('modal-title').innerHTML = `
        <div class="bg-gta-gold rounded-full p-2">
            <i data-lucide="car" class="w-6 h-6 text-gta-dark"></i>
        </div>
        <div>
            <h2 class="text-3xl font-bold">${vehicleName}</h2>
            <p class="text-gray-300 text-sm">${manufacturer}</p>
        </div>
    `;
    
    // Get vehicle features
    const features = formatVehicleFeatures(vehicle);
    
    // Create a beautiful, user-friendly modal content
    vehicleDetails.innerHTML = `
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <!-- Vehicle Image Section -->
            <div class="lg:col-span-1">
                <div class="bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl p-6 mb-6">
                    <img 
                        src="${imageUrl}" 
                        alt="${vehicleName}" 
                        class="w-full h-64 object-cover rounded-xl shadow-lg"
                        onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDIwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjNGNEY2Ii8+CjxnIG9wYWNpdHk9IjAuNSI+CjxwYXRoIGQ9Ik0xMDAgNDBMMTMwIDUwSDcwTDEwMCA0MFpNNzAgNTBIMTMwTDEyMCA2MEg4MEw3MCA1MFpNODAgNjBIMTIwTDExMCA3MEg5MEw4MCA2MFoiIGZpbGw9IiM5Q0EzQUYiLz4KPC9nPgo8dGV4dCB4PSIxMDAiIHk9IjU1IiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOUNBM0FGIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTIiPk5vIEltYWdlPC90ZXh0Pgo8L3N2Zz4K'; this.classList.add('bg-gray-200');"
                    >
                </div>
                
                <!-- Basic Information Card -->
                <div class="bg-white rounded-2xl p-6 shadow-lg">
                    <h3 class="text-lg font-bold text-gray-800 mb-4 flex items-center">
                        <i data-lucide="info" class="w-5 h-5 mr-2 text-blue-600"></i>
                        Basic Information
                    </h3>
                    <div class="space-y-3">
                        <div class="flex justify-between">
                            <span class="text-gray-600">Vehicle Class</span>
                            <span class="font-semibold text-gray-900">${vehicle.Class || 'Unknown'}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">Vehicle Type</span>
                            <span class="font-semibold text-gray-900">${vehicle.Type || 'Unknown'}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">Seating Capacity</span>
                            <span class="font-semibold text-gray-900">${vehicle.Seats || 'Unknown'} seats</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">Price</span>
                            <span class="font-semibold text-gray-900">${formatPrice(vehicle.Price)}</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Performance and Features Section -->
            <div class="lg:col-span-2 space-y-6">
                <!-- Performance Stats Grid -->
                <div class="bg-white rounded-2xl p-6 shadow-lg">
                    <h3 class="text-lg font-bold text-gray-800 mb-6 flex items-center">
                        <i data-lucide="gauge" class="w-5 h-5 mr-2 text-green-600"></i>
                        Performance Statistics
                    </h3>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                        ${createStatCard('zap', 'Max Speed', vehicle.MaxSpeed ? `${vehicle.MaxSpeed} mph` : 'N/A', 'green')}
                        ${createStatCard('clock', 'Acceleration', vehicle.Acceleration ? `${vehicle.Acceleration}s` : 'N/A', 'yellow')}
                        ${createStatCard('octagon', 'Braking', vehicle.Braking ? vehicle.Braking.toFixed(2) : 'N/A', 'red')}
                        ${createStatCard('grip', 'Traction', vehicle.Traction ? vehicle.Traction.toFixed(2) : 'N/A', 'purple')}
                    </div>
                </div>
                
                <!-- Features Section -->
                <div class="bg-white rounded-2xl p-6 shadow-lg">
                    <h3 class="text-lg font-bold text-gray-800 mb-4 flex items-center">
                        <i data-lucide="star" class="w-5 h-5 mr-2 text-yellow-600"></i>
                        Vehicle Features
                    </h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                        ${features.map(feature => `
                            <div class="flex items-center space-x-2 bg-gray-50 rounded-lg p-3">
                                <i data-lucide="check-circle" class="w-4 h-4 text-green-500"></i>
                                <span class="text-sm text-gray-700">${feature}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <!-- Dimensions Section -->
                ${vehicle.DimensionsMax || vehicle.DimensionsMin ? `
                <div class="bg-white rounded-2xl p-6 shadow-lg">
                    <h3 class="text-lg font-bold text-gray-800 mb-4 flex items-center">
                        <i data-lucide="ruler" class="w-5 h-5 mr-2 text-indigo-600"></i>
                        Vehicle Dimensions
                    </h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        ${vehicle.DimensionsMax ? `
                        <div>
                            <h4 class="font-semibold text-gray-700 mb-2">Maximum Dimensions</h4>
                            <div class="space-y-2 text-sm">
                                <div class="flex justify-between">
                                    <span class="text-gray-600">Length (X)</span>
                                    <span class="font-medium">${vehicle.DimensionsMax.X?.toFixed(2) || 'N/A'} units</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-gray-600">Width (Y)</span>
                                    <span class="font-medium">${vehicle.DimensionsMax.Y?.toFixed(2) || 'N/A'} units</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-gray-600">Height (Z)</span>
                                    <span class="font-medium">${vehicle.DimensionsMax.Z?.toFixed(2) || 'N/A'} units</span>
                                </div>
                            </div>
                        </div>
                        ` : ''}
                        ${vehicle.DimensionsMin ? `
                        <div>
                            <h4 class="font-semibold text-gray-700 mb-2">Minimum Dimensions</h4>
                            <div class="space-y-2 text-sm">
                                <div class="flex justify-between">
                                    <span class="text-gray-600">Length (X)</span>
                                    <span class="font-medium">${vehicle.DimensionsMin.X?.toFixed(2) || 'N/A'} units</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-gray-600">Width (Y)</span>
                                    <span class="font-medium">${vehicle.DimensionsMin.Y?.toFixed(2) || 'N/A'} units</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-gray-600">Height (Z)</span>
                                    <span class="font-medium">${vehicle.DimensionsMin.Z?.toFixed(2) || 'N/A'} units</span>
                                </div>
                            </div>
                        </div>
                        ` : ''}
                    </div>
                </div>
                ` : ''}
                
                <!-- Technical Details (Simplified) -->
                <div class="bg-white rounded-2xl p-6 shadow-lg">
                    <h3 class="text-lg font-bold text-gray-800 mb-4 flex items-center">
                        <i data-lucide="settings" class="w-5 h-5 mr-2 text-gray-600"></i>
                        Technical Details
                    </h3>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div class="space-y-2">
                            <div class="flex justify-between">
                                <span class="text-gray-600">Internal Name</span>
                                <span class="font-medium font-mono text-xs">${vehicle.Name || 'N/A'}</span>
                            </div>
                            <div class="flex justify-between">
                                <span class="text-gray-600">Model Hash</span>
                                <span class="font-medium font-mono text-xs">${vehicle.ModelHash || 'N/A'}</span>
                            </div>
                            ${vehicle.BoundingSphereRadius ? `
                            <div class="flex justify-between">
                                <span class="text-gray-600">Bounding Radius</span>
                                <span class="font-medium">${vehicle.BoundingSphereRadius.toFixed(2)} units</span>
                            </div>
                            ` : ''}
                        </div>
                        <div class="space-y-2">
                            ${vehicle.MaxBraking ? `
                            <div class="flex justify-between">
                                <span class="text-gray-600">Max Braking</span>
                                <span class="font-medium">${vehicle.MaxBraking.toFixed(2)}</span>
                            </div>
                            ` : ''}
                            ${vehicle.MaxTraction ? `
                            <div class="flex justify-between">
                                <span class="text-gray-600">Max Traction</span>
                                <span class="font-medium">${vehicle.MaxTraction.toFixed(2)}</span>
                            </div>
                            ` : ''}
                            ${vehicle.Rewards ? `
                            <div class="flex justify-between">
                                <span class="text-gray-600">Rewards</span>
                                <span class="font-medium">${vehicle.Rewards || 'None'}</span>
                            </div>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
    
    // Re-initialize Lucide icons
    lucide.createIcons();
}

function hideModal() {
    modal.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
}

// Initialize the application
showLoading();
fetch('https://raw.githubusercontent.com/DurtyFree/gta-v-data-dumps/refs/heads/master/vehicles.json')
    .then(response => {
        if (!response.ok) throw new Error('Network response was not ok');
        return response.json();
    })
    .then(data => {
        masterData = data;
        totalVehicles.textContent = `${data.length} vehicles`;
        updateUI();
        // Initialize Lucide icons
        lucide.createIcons();
    })
    .catch(error => {
        console.error('Error loading data:', error);
        showError('Failed to load vehicle data. Please check your internet connection.');
    });

// Event listeners
searchInput.addEventListener('input', updateUI);

// View toggle event listeners
listView.addEventListener('click', () => switchView('list'));
gridView.addEventListener('click', () => switchView('grid'));

// Table and grid click handlers
table.addEventListener('click', (event) => {
    if (event.target.tagName === 'TH' || event.target.closest('th')) {
        const th = event.target.closest('th');
        if (th && th.dataset.sort) {
            const column = th.dataset.sort;
        if (sortColumn === column) {
            sortDirection = -sortDirection;
        } else {
            sortColumn = column;
            sortDirection = 1;
        }
            updateUI();
        }
    } else {
        const row = event.target.closest('tr');
        if (row && row.dataset.index) {
            const index = parseInt(row.dataset.index);
            const vehicle = displayedData[index];
            showModal(vehicle);
        }
    }
});

vehiclesGrid.addEventListener('click', (event) => {
    const card = event.target.closest('[data-index]');
    if (card && card.dataset.index) {
        const index = parseInt(card.dataset.index);
        const vehicle = displayedData[index];
        showModal(vehicle);
    }
});

closeModal.addEventListener('click', hideModal);

modal.addEventListener('click', (event) => {
    if (event.target === modal) {
        hideModal();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        hideModal();
    } else if (event.key === '/' && !modal.classList.contains('hidden') === false) {
        event.preventDefault();
        searchInput.focus();
    }
});

// Initialize Lucide icons on page load
document.addEventListener('DOMContentLoaded', () => {
    searchInput.focus();
    lucide.createIcons();
});