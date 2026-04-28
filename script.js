// Enhanced script.js with shared state management
document.addEventListener('DOMContentLoaded', () => {
    // Wait for app to initialize
    setTimeout(() => {
        initializePage();
    }, 100);
});

function initializePage() {
    setupMobileMenu();
    setupMusicPlayer();
    setupSearch();
    setupInteractions();
    loadUserData();
}

function setupMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');

    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('hidden');
        });

        // Close sidebar when clicking outside on mobile
        document.addEventListener('click', (e) => {
            if (window.innerWidth < 768) {
                if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
                    sidebar.classList.add('hidden');
                }
            }
        });
    }
}

function setupMusicPlayer() {
    const playButton = document.querySelector('.gradient-bg.w-12.h-12');
    const progressBar = document.querySelector('.gradient-bg.rounded-full');
    
    if (playButton) {
        playButton.addEventListener('click', () => {
            if (window.app) {
                window.app.togglePlayPause();
            }
        });
    }
    
    // Setup progress bar simulation
    if (progressBar) {
        simulateProgress();
    }
}

function simulateProgress() {
    let progress = 33; // Start at 1:23 of 3:24
    const interval = setInterval(() => {
        if (!window.app || !window.app.isPlaying || progress >= 100) {
            clearInterval(interval);
            return;
        }
        progress += 1;
        const progressBar = document.querySelector('.gradient-bg.rounded-full');
        if (progressBar) {
            progressBar.style.width = progress + '%';
        }
        
        // Update time display
        const timeElements = document.querySelectorAll('.text-sm');
        if (timeElements.length > 3) {
            const currentSeconds = Math.floor((progress / 100) * 204); // 3:24 = 204 seconds
            const minutes = Math.floor(currentSeconds / 60);
            const seconds = currentSeconds % 60;
            timeElements[3].textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        }
    }, 1000);
}

function setupSearch() {
    const searchInput = document.querySelector('input[type="text"]');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value;
            if (window.app && query.length > 2) {
                const results = window.app.search(query);
                displaySearchResults(results, searchInput);
            }
        });
    }
}

function displaySearchResults(results, searchInput) {
    // Remove existing results
    const existingResults = document.querySelector('.search-results');
    if (existingResults) {
        existingResults.remove();
    }
    
    if (results.length === 0) return;
    
    const resultsContainer = document.createElement('div');
    resultsContainer.className = 'search-results glass rounded-lg mt-2 p-4 absolute z-50 w-full max-w-md';
    resultsContainer.innerHTML = `
        <h4 class="font-semibold mb-2">Search Results</h4>
        <div class="space-y-2">
            ${results.map(result => `
                <div class="p-2 hover:bg-white/10 rounded cursor-pointer" onclick="selectSearchResult('${result.type}', '${result.title || result.name}')">
                    <div class="flex items-center space-x-2">
                        <i class="fas fa-${result.type === 'song' ? 'music' : result.type === 'artist' ? 'user' : 'album'} text-gray-400"></i>
                        <div>
                            <p class="text-sm font-medium">${result.title || result.name}</p>
                            <p class="text-xs text-gray-400">${result.artist || result.followers || 'Various Artists'}</p>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    
    // Position results below search input
    const rect = searchInput.getBoundingClientRect();
    resultsContainer.style.top = (rect.bottom + 5) + 'px';
    resultsContainer.style.left = rect.left + 'px';
    
    document.body.appendChild(resultsContainer);
    
    // Close results when clicking outside
    setTimeout(() => {
        document.addEventListener('click', function closeResults(e) {
            if (!resultsContainer.contains(e.target) && e.target !== searchInput) {
                resultsContainer.remove();
                document.removeEventListener('click', closeResults);
            }
        });
    }, 100);
}

function selectSearchResult(type, name) {
    if (window.app) {
        window.app.showNotification(`Selected ${type}: ${name}`, 'info');
    }
    // Remove search results
    const results = document.querySelector('.search-results');
    if (results) results.remove();
}

function setupInteractions() {
    // Like buttons
    document.querySelectorAll('.fa-heart').forEach(heart => {
        heart.addEventListener('click', (e) => {
            e.preventDefault();
            if (window.app && window.app.currentSong) {
                window.app.toggleLike(window.app.currentSong);
            }
        });
    });
    
    // Music cards
    document.querySelectorAll('.music-card').forEach(card => {
        card.addEventListener('click', function() {
            const titleEl = this.querySelector('h3, h4');
            const artistEl = this.querySelector('p');
            
            if (titleEl && artistEl && window.app) {
                const song = {
                    id: 'song_' + Date.now(),
                    title: titleEl.textContent,
                    artist: artistEl.textContent.split('•')[0].trim(),
                    duration: '3:24'
                };
                window.app.playSong(song);
            }
        });
    });
    
    // Upload music buttons
    document.querySelectorAll('button').forEach(button => {
        if (button.textContent.includes('Upload Music')) {
            button.addEventListener('click', showUploadModal);
        }
    });
    
    // Profile button
    document.querySelectorAll('.fa-user-circle').forEach(button => {
        button.addEventListener('click', showProfileModal);
    });
    
    // Notification bell
    document.querySelectorAll('.fa-bell').forEach(button => {
        button.addEventListener('click', showNotificationsModal);
    });
}

function loadUserData() {
    if (window.app) {
        // Update UI based on user data
        updateLikeButtons();
        updateFollowButtons();
    }
}

function updateLikeButtons() {
    if (!window.app) return;
    
    document.querySelectorAll('.fa-heart').forEach(heart => {
        const songCard = heart.closest('.music-card');
        if (songCard) {
            const titleEl = songCard.querySelector('h3, h4');
            if (titleEl) {
                const songTitle = titleEl.textContent;
                const isLiked = window.app.likedSongs.some(s => s.title === songTitle);
                heart.classList.toggle('text-red-500', isLiked);
            }
        }
    });
}

function updateFollowButtons() {
    if (!window.app) return;
    
    document.querySelectorAll('button').forEach(button => {
        if (button.textContent === 'Follow') {
            const artistCard = button.closest('.music-card, .glass.round-lg');
            if (artistCard) {
                const nameEl = artistCard.querySelector('h3, h4');
                if (nameEl) {
                    const artistName = nameEl.textContent;
                    const isFollowing = window.app.followedArtists.some(a => a.name === artistName);
                    if (isFollowing) {
                        button.textContent = 'Following';
                        button.classList.remove('text-purple-400');
                        button.classList.add('text-gray-400');
                    }
                }
            }
        }
    });
}

function showUploadModal() {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="glass rounded-2xl p-6 max-w-md w-full mx-4">
            <h3 class="text-xl font-bold mb-4">Upload Your Music</h3>
            <div class="space-y-4">
                <div>
                    <label class="block text-sm font-medium mb-2">Song Title</label>
                    <input type="text" id="uploadTitle" class="w-full glass rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500" placeholder="Enter song title">
                </div>
                <div>
                    <label class="block text-sm font-medium mb-2">Artist Name</label>
                    <input type="text" id="uploadArtist" class="w-full glass rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500" placeholder="Enter artist name">
                </div>
                <div>
                    <label class="block text-sm font-medium mb-2">Genre</label>
                    <select id="uploadGenre" class="w-full glass rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500">
                        <option>Pop</option>
                        <option>Rock</option>
                        <option>Electronic</option>
                        <option>Folk</option>
                        <option>Indie</option>
                    </select>
                </div>
                <div>
                    <label class="block text-sm font-medium mb-2">Audio File</label>
                    <div class="glass rounded-lg px-4 py-8 text-center border-2 border-dashed border-gray-600">
                        <i class="fas fa-cloud-upload-alt text-3xl mb-2"></i>
                        <p class="text-sm">Click to upload or drag and drop</p>
                        <p class="text-xs text-gray-400">MP3, WAV up to 10MB</p>
                    </div>
                </div>
                <div class="flex space-x-3">
                    <button onclick="uploadMusic()" class="flex-1 gradient-bg text-white py-2 rounded-lg hover-scale">Upload</button>
                    <button onclick="this.closest('.fixed').remove()" class="flex-1 glass py-2 rounded-lg hover-scale">Cancel</button>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function uploadMusic() {
    const title = document.getElementById('uploadTitle').value;
    const artist = document.getElementById('uploadArtist').value;
    const genre = document.getElementById('uploadGenre').value;
    
    if (title && artist && window.app) {
        const newSong = {
            id: 'song_' + Date.now(),
            title: title,
            artist: artist,
            genre: genre,
            duration: '3:24',
            uploaded: true
        };
        
        // Add to liked songs by default for uploaded songs
        window.app.likedSongs.push(newSong);
        window.app.saveLikedSongs();
        
        window.app.showNotification(`Successfully uploaded: ${title}`, 'success');
        document.querySelector('.fixed.inset-0').remove();
    }
}

function showProfileModal() {
    if (!window.app) return;
    
    const stats = window.app.getListeningStats();
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="glass rounded-2xl p-6 max-w-md w-full mx-4">
            <h3 class="text-xl font-bold mb-4">User Profile</h3>
            <div class="space-y-4">
                <div class="flex items-center space-x-4">
                    <div class="w-16 h-16 gradient-bg rounded-full flex items-center justify-center">
                        <i class="fas fa-user text-2xl"></i>
                    </div>
                    <div>
                        <h4 class="font-semibold">${window.app.currentUser.name}</h4>
                        <p class="text-sm text-gray-400">Premium Member</p>
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-4 text-center">
                    <div class="glass rounded-lg p-3">
                        <p class="text-2xl font-bold">${stats.totalSongs}</p>
                        <p class="text-xs text-gray-400">Liked Songs</p>
                    </div>
                    <div class="glass rounded-lg p-3">
                        <p class="text-2xl font-bold">${stats.totalPlaylists}</p>
                        <p class="text-xs text-gray-400">Playlists</p>
                    </div>
                    <div class="glass rounded-lg p-3">
                        <p class="text-2xl font-bold">${stats.followedArtists}</p>
                        <p class="text-xs text-gray-400">Following</p>
                    </div>
                    <div class="glass rounded-lg p-3">
                        <p class="text-2xl font-bold">${stats.songsPlayed}</p>
                        <p class="text-xs text-gray-400">Songs Played</p>
                    </div>
                </div>
                <div class="space-y-2">
                    <button onclick="showLikedSongs()" class="w-full glass py-2 rounded-lg text-left px-4 hover:bg-white/10">
                        <i class="fas fa-heart mr-2"></i>Liked Songs
                    </button>
                    <button onclick="showPlaylists()" class="w-full glass py-2 rounded-lg text-left px-4 hover:bg-white/10">
                        <i class="fas fa-list mr-2"></i>My Playlists
                    </button>
                    <button onclick="exportData()" class="w-full glass py-2 rounded-lg text-left px-4 hover:bg-white/10">
                        <i class="fas fa-download mr-2"></i>Export Data
                    </button>
                    <button onclick="toggleTheme()" class="w-full glass py-2 rounded-lg text-left px-4 hover:bg-white/10">
                        <i class="fas fa-moon mr-2"></i>Toggle Theme
                    </button>
                </div>
                <button onclick="this.closest('.fixed').remove()" class="w-full glass py-2 rounded-lg hover-scale">Close</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function showLikedSongs() {
    if (!window.app) return;
    
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="glass rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-96 overflow-y-auto">
            <h3 class="text-xl font-bold mb-4">Liked Songs</h3>
            <div class="space-y-2">
                ${window.app.likedSongs.length > 0 ? window.app.likedSongs.map(song => `
                    <div class="glass rounded-lg p-3 flex items-center justify-between">
                        <div>
                            <h4 class="font-semibold">${song.title}</h4>
                            <p class="text-sm text-gray-400">${song.artist}</p>
                        </div>
                        <button onclick="playLikedSong('${song.id}')" class="gradient-bg px-3 py-1 rounded-full text-sm">
                            <i class="fas fa-play"></i>
                        </button>
                    </div>
                `).join('') : '<p class="text-gray-400">No liked songs yet</p>'}
            </div>
            <button onclick="this.closest('.fixed').remove()" class="w-full glass py-2 rounded-lg mt-4 hover-scale">Close</button>
        </div>
    `;
    document.body.appendChild(modal);
}

function playLikedSong(songId) {
    if (!window.app) return;
    
    const song = window.app.likedSongs.find(s => s.id === songId);
    if (song) {
        window.app.playSong(song);
    }
}

function showPlaylists() {
    if (!window.app) return;
    
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="glass rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-96 overflow-y-auto">
            <h3 class="text-xl font-bold mb-4">My Playlists</h3>
            <div class="space-y-2">
                ${window.app.savedPlaylists.map(playlist => `
                    <div class="glass rounded-lg p-3">
                        <div class="flex items-center justify-between">
                            <div>
                                <h4 class="font-semibold">${playlist.name}</h4>
                                <p class="text-sm text-gray-400">${playlist.songs.length} songs</p>
                            </div>
                            <button onclick="viewPlaylist('${playlist.id}')" class="gradient-bg px-3 py-1 rounded-full text-sm">
                                View
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
            <button onclick="createNewPlaylist()" class="w-full gradient-bg text-white py-2 rounded-lg mt-4 hover-scale">
                <i class="fas fa-plus mr-2"></i>Create New Playlist
            </button>
            <button onclick="this.closest('.fixed').remove()" class="w-full glass py-2 rounded-lg mt-2 hover-scale">Close</button>
        </div>
    `;
    document.body.appendChild(modal);
}

function createNewPlaylist() {
    const name = prompt('Enter playlist name:');
    if (name && window.app) {
        window.app.createPlaylist(name);
        document.querySelector('.fixed.inset-0').remove();
        showPlaylists(); // Refresh the list
    }
}

function viewPlaylist(playlistId) {
    if (!window.app) return;
    
    const playlist = window.app.savedPlaylists.find(p => p.id === playlistId);
    if (!playlist) return;
    
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="glass rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-96 overflow-y-auto">
            <h3 class="text-xl font-bold mb-4">${playlist.name}</h3>
            <div class="space-y-2">
                ${playlist.songs.length > 0 ? playlist.songs.map(song => `
                    <div class="glass rounded-lg p-3 flex items-center justify-between">
                        <div>
                            <h4 class="font-semibold">${song.title}</h4>
                            <p class="text-sm text-gray-400">${song.artist}</p>
                        </div>
                        <button onclick="playLikedSong('${song.id}')" class="gradient-bg px-3 py-1 rounded-full text-sm">
                            <i class="fas fa-play"></i>
                        </button>
                    </div>
                `).join('') : '<p class="text-gray-400">No songs in this playlist</p>'}
            </div>
            <button onclick="this.closest('.fixed').remove()" class="w-full glass py-2 rounded-lg mt-4 hover-scale">Close</button>
        </div>
    `;
    document.body.appendChild(modal);
}

function exportData() {
    if (window.app) {
        window.app.exportUserData();
    }
}

function toggleTheme() {
    if (window.app) {
        window.app.toggleTheme();
    }
}

function showNotificationsModal() {
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50';
    modal.innerHTML = `
        <div class="glass rounded-2xl p-6 max-w-md w-full mx-4 max-h-96 overflow-y-auto">
            <h3 class="text-xl font-bold mb-4">Notifications</h3>
            <div class="space-y-3">
                <div class="glass rounded-lg p-3">
                    <div class="flex items-start space-x-3">
                        <div class="w-8 h-8 gradient-bg rounded-full flex items-center justify-center flex-shrink-0">
                            <i class="fas fa-music text-xs"></i>
                        </div>
                        <div class="flex-1">
                            <p class="text-sm font-semibold">New song from Local Artist 1</p>
                            <p class="text-xs text-gray-400">Check out their latest release!</p>
                            <p class="text-xs text-gray-500 mt-1">2 hours ago</p>
                        </div>
                    </div>
                </div>
                <div class="glass rounded-lg p-3">
                    <div class="flex items-start space-x-3">
                        <div class="w-8 h-8 gradient-bg rounded-full flex items-center justify-center flex-shrink-0">
                            <i class="fas fa-radio text-xs"></i>
                        </div>
                        <div class="flex-1">
                            <p class="text-sm font-semibold">College Radio is live</p>
                            <p class="text-xs text-gray-400">Tune in to the student broadcast</p>
                            <p class="text-xs text-gray-500 mt-1">5 hours ago</p>
                        </div>
                    </div>
                </div>
            </div>
            <button onclick="this.closest('.fixed').remove()" class="w-full glass py-2 rounded-lg mt-4 hover-scale">Close</button>
        </div>
    `;
    document.body.appendChild(modal);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

// Search functionality
const searchInput = document.querySelector('input[type="text"]');
searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    // Implement search logic here
    console.log('Searching for:', query);
});

// Navigation smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// Music card interactions
document.querySelectorAll('.music-card').forEach(card => {
    card.addEventListener('click', function() {
        // Remove active state from all cards
        document.querySelectorAll('.music-card').forEach(c => c.classList.remove('ring-2', 'ring-purple-500'));
        // Add active state to clicked card
        this.classList.add('ring-2', 'ring-purple-500');
    });
});

// Radio live indicator animation
document.querySelectorAll('.pulse').forEach(element => {
    setInterval(() => {
        element.style.opacity = element.style.opacity === '0.5' ? '1' : '0.5';
    }, 1000);
});

// AI Assistant mock responses
document.querySelectorAll('.glass.rounded-lg.p-4 button').forEach(button => {
    button.addEventListener('click', (e) => {
        e.preventDefault();
        const buttonText = button.textContent;
        
        // Create a simple notification
        const notification = document.createElement('div');
        notification.className = 'fixed top-24 right-6 glass rounded-lg p-4 z-50';
        notification.innerHTML = `
            <div class="flex items-center space-x-3">
                <i class="fas fa-robot text-purple-400"></i>
                <div>
                    <p class="font-semibold">AI Assistant</p>
                    <p class="text-sm text-gray-300">Processing your request for ${buttonText}...</p>
                </div>
            </div>
        `;
        document.body.appendChild(notification);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    });
});

// Upload music simulation
document.querySelectorAll('button').forEach(button => {
    if (button.textContent.includes('Upload Music')) {
        button.addEventListener('click', () => {
            const modal = document.createElement('div');
            modal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50';
            modal.innerHTML = `
                <div class="glass rounded-2xl p-6 max-w-md w-full mx-4">
                    <h3 class="text-xl font-bold mb-4">Upload Your Music</h3>
                    <div class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium mb-2">Song Title</label>
                            <input type="text" class="w-full glass rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500" placeholder="Enter song title">
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-2">Artist Name</label>
                            <input type="text" class="w-full glass rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500" placeholder="Enter artist name">
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-2">Genre</label>
                            <select class="w-full glass rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500">
                                <option>Pop</option>
                                <option>Rock</option>
                                <option>Electronic</option>
                                <option>Folk</option>
                                <option>Indie</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium mb-2">Audio File</label>
                            <div class="glass rounded-lg px-4 py-8 text-center border-2 border-dashed border-gray-600">
                                <i class="fas fa-cloud-upload-alt text-3xl mb-2"></i>
                                <p class="text-sm">Click to upload or drag and drop</p>
                                <p class="text-xs text-gray-400">MP3, WAV up to 10MB</p>
                            </div>
                        </div>
                        <div class="flex space-x-3">
                            <button class="flex-1 gradient-bg text-white py-2 rounded-lg hover-scale">Upload</button>
                            <button class="flex-1 glass py-2 rounded-lg hover-scale" onclick="this.closest('.fixed').remove()">Cancel</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            
            // Close modal when clicking outside
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.remove();
                }
            });
        });
    }
});

// Profile button functionality
document.querySelectorAll('.fa-user-circle').forEach(button => {
    button.addEventListener('click', () => {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50';
        modal.innerHTML = `
            <div class="glass rounded-2xl p-6 max-w-md w-full mx-4">
                <h3 class="text-xl font-bold mb-4">User Profile</h3>
                <div class="space-y-4">
                    <div class="flex items-center space-x-4">
                        <div class="w-16 h-16 gradient-bg rounded-full flex items-center justify-center">
                            <i class="fas fa-user text-2xl"></i>
                        </div>
                        <div>
                            <h4 class="font-semibold">Music Lover</h4>
                            <p class="text-sm text-gray-400">Premium Member</p>
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-4 text-center">
                        <div class="glass rounded-lg p-3">
                            <p class="text-2xl font-bold">127</p>
                            <p class="text-xs text-gray-400">Saved Songs</p>
                        </div>
                        <div class="glass rounded-lg p-3">
                            <p class="text-2xl font-bold">15</p>
                            <p class="text-xs text-gray-400">Playlists</p>
                        </div>
                        <div class="glass rounded-lg p-3">
                            <p class="text-2xl font-bold">42</p>
                            <p class="text-xs text-gray-400">Following</p>
                        </div>
                    </div>
                    <div class="space-y-2">
                        <button class="w-full glass py-2 rounded-lg text-left px-4 hover:bg-white/10">
                            <i class="fas fa-heart mr-2"></i>Liked Songs
                        </button>
                        <button class="w-full glass py-2 rounded-lg text-left px-4 hover:bg-white/10">
                            <i class="fas fa-history mr-2"></i>Listening History
                        </button>
                        <button class="w-full glass py-2 rounded-lg text-left px-4 hover:bg-white/10">
                            <i class="fas fa-cog mr-2"></i>Settings
                        </button>
                    </div>
                    <button class="w-full glass py-2 rounded-lg hover-scale" onclick="this.closest('.fixed').remove()">Close</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    });
});

// Notification bell functionality
document.querySelectorAll('.fa-bell').forEach(button => {
    button.addEventListener('click', () => {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50';
        modal.innerHTML = `
            <div class="glass rounded-2xl p-6 max-w-md w-full mx-4 max-h-96 overflow-y-auto">
                <h3 class="text-xl font-bold mb-4">Notifications</h3>
                <div class="space-y-3">
                    <div class="glass rounded-lg p-3">
                        <div class="flex items-start space-x-3">
                            <div class="w-8 h-8 gradient-bg rounded-full flex items-center justify-center flex-shrink-0">
                                <i class="fas fa-music text-xs"></i>
                            </div>
                            <div class="flex-1">
                                <p class="text-sm font-semibold">New song from Local Artist 1</p>
                                <p class="text-xs text-gray-400">Check out their latest release!</p>
                                <p class="text-xs text-gray-500 mt-1">2 hours ago</p>
                            </div>
                        </div>
                    </div>
                    <div class="glass rounded-lg p-3">
                        <div class="flex items-start space-x-3">
                            <div class="w-8 h-8 gradient-bg rounded-full flex items-center justify-center flex-shrink-0">
                                <i class="fas fa-radio text-xs"></i>
                            </div>
                            <div class="flex-1">
                                <p class="text-sm font-semibold">College Radio is live</p>
                                <p class="text-xs text-gray-400">Tune in to the student broadcast</p>
                                <p class="text-xs text-gray-500 mt-1">5 hours ago</p>
                            </div>
                        </div>
                    </div>
                    <div class="glass rounded-lg p-3">
                        <div class="flex items-start space-x-3">
                            <div class="w-8 h-8 gradient-bg rounded-full flex items-center justify-center flex-shrink-0">
                                <i class="fas fa-heart text-xs"></i>
                            </div>
                            <div class="flex-1">
                                <p class="text-sm font-semibold">Your song is trending!</p>
                                <p class="text-xs text-gray-400">"Summer Vibes" reached 1k plays</p>
                                <p class="text-xs text-gray-500 mt-1">1 day ago</p>
                            </div>
                        </div>
                    </div>
                </div>
                <button class="w-full glass py-2 rounded-lg mt-4 hover-scale" onclick="this.closest('.fixed').remove()">Close</button>
            </div>
        `;
        document.body.appendChild(modal);
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    });
});

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
    console.log('SurSangam Music Platform loaded successfully!');
    
    // Add some initial animations
    document.querySelectorAll('.music-card').forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
});
