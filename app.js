// SurSangam - Shared State Management and Utilities
class SurSangamApp {
    constructor() {
        this.currentUser = this.loadUser();
        this.currentSong = this.loadCurrentSong();
        this.isPlaying = false;
        this.likedSongs = this.loadLikedSongs();
        this.followedArtists = this.loadFollowedArtists();
        this.savedPlaylists = this.loadPlaylists();
        this.notifications = [];
        this.searchHistory = this.loadSearchHistory();
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.restorePlayerState();
        this.setupNavigation();
        this.initializeNotifications();
    }
    
    // User Management
    loadUser() {
        const user = localStorage.getItem('sursangam_user');
        return user ? JSON.parse(user) : {
            id: 'user_' + Date.now(),
            name: 'Music Lover',
            email: 'user@sursangam.com',
            avatar: null,
            preferences: {
                theme: 'dark',
                language: 'en',
                autoplay: true,
                quality: 'high'
            },
            stats: {
                totalPlayTime: 0,
                songsPlayed: 0,
                playlistsCreated: 0
            }
        };
    }
    
    saveUser() {
        localStorage.setItem('sursangam_user', JSON.stringify(this.currentUser));
    }
    
    // Music State Management
    loadCurrentSong() {
        const song = localStorage.getItem('sursangam_current_song');
        return song ? JSON.parse(song) : null;
    }
    
    saveCurrentSong(song) {
        this.currentSong = song;
        localStorage.setItem('sursangam_current_song', JSON.stringify(song));
        this.updatePlayerUI();
    }
    
    loadLikedSongs() {
        const songs = localStorage.getItem('sursangam_liked_songs');
        return songs ? JSON.parse(songs) : [];
    }
    
    saveLikedSongs() {
        localStorage.setItem('sursangam_liked_songs', JSON.stringify(this.likedSongs));
    }
    
    loadFollowedArtists() {
        const artists = localStorage.getItem('sursangam_followed_artists');
        return artists ? JSON.parse(artists) : [];
    }
    
    saveFollowedArtists() {
        localStorage.setItem('sursangam_followed_artists', JSON.stringify(this.followedArtists));
    }
    
    loadPlaylists() {
        const playlists = localStorage.getItem('sursangam_playlists');
        return playlists ? JSON.parse(playlists) : [
            {
                id: 'playlist_favorites',
                name: 'My Favorites',
                songs: [],
                created: new Date().toISOString()
            }
        ];
    }
    
    savePlaylists() {
        localStorage.setItem('sursangam_playlists', JSON.stringify(this.savedPlaylists));
    }
    
    loadSearchHistory() {
        const history = localStorage.getItem('sursangam_search_history');
        return history ? JSON.parse(history) : [];
    }
    
    saveSearchHistory() {
        localStorage.setItem('sursangam_search_history', JSON.stringify(this.searchHistory));
    }
    
    // Player Functions
    playSong(song) {
        this.currentSong = song;
        this.isPlaying = true;
        this.saveCurrentSong(song);
        this.updatePlayerUI();
        this.incrementPlayCount(song);
        this.showNotification(`Now playing: ${song.title}`, 'success');
    }
    
    pauseSong() {
        this.isPlaying = false;
        this.updatePlayerUI();
    }
    
    resumeSong() {
        this.isPlaying = true;
        this.updatePlayerUI();
    }
    
    togglePlayPause() {
        if (this.isPlaying) {
            this.pauseSong();
        } else {
            this.resumeSong();
        }
    }
    
    nextSong() {
        // Implementation for next song in queue
        this.showNotification('Next song feature coming soon!', 'info');
    }
    
    previousSong() {
        // Implementation for previous song
        this.showNotification('Previous song feature coming soon!', 'info');
    }
    
    updatePlayerUI() {
        const player = document.querySelector('.fixed.bottom-0');
        if (!player || !this.currentSong) return;
        
        const titleEl = player.querySelector('h4');
        const artistEl = player.querySelector('p');
        const playBtn = player.querySelector('.fa-play, .fa-pause');
        
        if (titleEl) titleEl.textContent = this.currentSong.title;
        if (artistEl) artistEl.textContent = this.currentSong.artist;
        if (playBtn) {
            playBtn.className = this.isPlaying ? 'fas fa-pause' : 'fas fa-play';
        }
    }
    
    restorePlayerState() {
        if (this.currentSong) {
            this.updatePlayerUI();
        }
    }
    
    incrementPlayCount(song) {
        this.currentUser.stats.songsPlayed++;
        this.saveUser();
    }
    
    // Like Functions
    toggleLike(song) {
        const index = this.likedSongs.findIndex(s => s.id === song.id);
        if (index > -1) {
            this.likedSongs.splice(index, 1);
            this.showNotification(`Removed from likes: ${song.title}`, 'info');
        } else {
            this.likedSongs.push(song);
            this.showNotification(`Added to likes: ${song.title}`, 'success');
        }
        this.saveLikedSongs();
        this.updateLikeButtons();
    }
    
    isLiked(song) {
        return this.likedSongs.some(s => s.id === song.id);
    }
    
    updateLikeButtons() {
        document.querySelectorAll('.fa-heart').forEach(heart => {
            const songCard = heart.closest('.music-card');
            if (songCard) {
                const songTitle = songCard.querySelector('h3, h4')?.textContent;
                if (songTitle && this.currentSong && this.currentSong.title === songTitle) {
                    heart.classList.toggle('text-red-500', this.isLiked(this.currentSong));
                }
            }
        });
    }
    
    // Artist Follow Functions
    toggleFollowArtist(artist) {
        const index = this.followedArtists.findIndex(a => a.id === artist.id);
        if (index > -1) {
            this.followedArtists.splice(index, 1);
            this.showNotification(`Unfollowed: ${artist.name}`, 'info');
        } else {
            this.followedArtists.push(artist);
            this.showNotification(`Following: ${artist.name}`, 'success');
        }
        this.saveFollowedArtists();
    }
    
    isFollowingArtist(artist) {
        return this.followedArtists.some(a => a.id === artist.id);
    }
    
    // Playlist Functions
    createPlaylist(name, description = '') {
        const playlist = {
            id: 'playlist_' + Date.now(),
            name: name,
            description: description,
            songs: [],
            created: new Date().toISOString(),
            modified: new Date().toISOString()
        };
        this.savedPlaylists.push(playlist);
        this.savePlaylists();
        this.currentUser.stats.playlistsCreated++;
        this.saveUser();
        this.showNotification(`Playlist created: ${name}`, 'success');
        return playlist;
    }
    
    addToPlaylist(playlistId, song) {
        const playlist = this.savedPlaylists.find(p => p.id === playlistId);
        if (playlist) {
            if (!playlist.songs.some(s => s.id === song.id)) {
                playlist.songs.push(song);
                playlist.modified = new Date().toISOString();
                this.savePlaylists();
                this.showNotification(`Added to ${playlist.name}: ${song.title}`, 'success');
            } else {
                this.showNotification(`Already in ${playlist.name}: ${song.title}`, 'info');
            }
        }
    }
    
    removeFromPlaylist(playlistId, songId) {
        const playlist = this.savedPlaylists.find(p => p.id === playlistId);
        if (playlist) {
            playlist.songs = playlist.songs.filter(s => s.id !== songId);
            playlist.modified = new Date().toISOString();
            this.savePlaylists();
            this.showNotification(`Removed from ${playlist.name}`, 'info');
        }
    }
    
    // Search Functions
    search(query) {
        if (!query.trim()) return [];
        
        // Add to search history
        if (!this.searchHistory.includes(query)) {
            this.searchHistory.unshift(query);
            if (this.searchHistory.length > 10) {
                this.searchHistory.pop();
            }
            this.saveSearchHistory();
        }
        
        // Mock search results
        const mockResults = [
            { type: 'song', title: query, artist: 'Local Artist', id: 'song_' + Date.now() },
            { type: 'artist', name: query, followers: '1.2k', id: 'artist_' + Date.now() },
            { type: 'album', title: query, artist: 'Various Artists', id: 'album_' + Date.now() }
        ];
        
        return mockResults;
    }
    
    // Navigation
    setupNavigation() {
        // Add navigation event listeners
        document.querySelectorAll('a[href]').forEach(link => {
            link.addEventListener('click', (e) => {
                const href = link.getAttribute('href');
                if (href.startsWith('#')) {
                    e.preventDefault();
                    this.handleInternalNavigation(href);
                }
            });
        });
    }
    
    handleInternalNavigation(hash) {
        // Handle internal navigation
        this.showNotification(`Navigating to ${hash}`, 'info');
    }
    
    // Notification System
    showNotification(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `fixed top-24 right-6 glass rounded-lg p-4 z-50 notification-${type}`;
        
        const icons = {
            success: 'fa-check-circle text-green-400',
            error: 'fa-exclamation-circle text-red-400',
            info: 'fa-info-circle text-blue-400',
            warning: 'fa-exclamation-triangle text-yellow-400'
        };
        
        notification.innerHTML = `
            <div class="flex items-center space-x-3">
                <i class="fas ${icons[type]}"></i>
                <div>
                    <p class="font-semibold capitalize">${type}</p>
                    <p class="text-sm text-gray-300">${message}</p>
                </div>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
            notification.style.opacity = '1';
        }, 10);
        
        // Remove after duration
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 300);
        }, duration);
        
        // Store notification
        this.notifications.push({
            message,
            type,
            timestamp: new Date().toISOString()
        });
    }
    
    initializeNotifications() {
        // Check for welcome message
        const lastVisit = localStorage.getItem('sursangam_last_visit');
        const now = new Date().toISOString();
        
        if (!lastVisit || this.isNewDay(lastVisit, now)) {
            setTimeout(() => {
                this.showNotification('Welcome back to SurSangam! 🎵', 'success', 5000);
            }, 1000);
        }
        
        localStorage.setItem('sursangam_last_visit', now);
    }
    
    isNewDay(lastVisit, now) {
        const last = new Date(lastVisit);
        const current = new Date(now);
        return last.toDateString() !== current.toDateString();
    }
    
    // Event Listeners
    setupEventListeners() {
        // Global play/pause button
        document.addEventListener('click', (e) => {
            if (e.target.closest('.gradient-bg.w-12.h-12')) {
                this.togglePlayPause();
            }
            
            // Like buttons
            if (e.target.classList.contains('fa-heart')) {
                e.preventDefault();
                const songCard = e.target.closest('.music-card');
                if (songCard && this.currentSong) {
                    this.toggleLike(this.currentSong);
                }
            }
            
            // Search functionality
            if (e.target.closest('input[type="text"]')) {
                const searchInput = e.target.closest('input[type="text"]');
                searchInput.addEventListener('input', (e) => {
                    const query = e.target.value;
                    if (query.length > 2) {
                        const results = this.search(query);
                        this.displaySearchResults(results);
                    }
                });
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
                e.preventDefault();
                this.togglePlayPause();
            }
        });
    }
    
    displaySearchResults(results) {
        // Implementation for displaying search results
        console.log('Search results:', results);
    }
    
    // Data Management
    exportUserData() {
        const data = {
            user: this.currentUser,
            likedSongs: this.likedSongs,
            playlists: this.savedPlaylists,
            followedArtists: this.followedArtists,
            searchHistory: this.searchHistory
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sursangam_data_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.showNotification('Data exported successfully!', 'success');
    }
    
    importUserData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                if (data.user) {
                    this.currentUser = data.user;
                    this.saveUser();
                }
                
                if (data.likedSongs) {
                    this.likedSongs = data.likedSongs;
                    this.saveLikedSongs();
                }
                
                if (data.playlists) {
                    this.savedPlaylists = data.playlists;
                    this.savePlaylists();
                }
                
                if (data.followedArtists) {
                    this.followedArtists = data.followedArtists;
                    this.saveFollowedArtists();
                }
                
                this.showNotification('Data imported successfully!', 'success');
                setTimeout(() => location.reload(), 1000);
                
            } catch (error) {
                this.showNotification('Failed to import data', 'error');
            }
        };
        reader.readAsText(file);
    }
    
    // Analytics
    getListeningStats() {
        return {
            totalSongs: this.likedSongs.length,
            totalPlaylists: this.savedPlaylists.length,
            followedArtists: this.followedArtists.length,
            totalPlayTime: this.currentUser.stats.totalPlayTime,
            songsPlayed: this.currentUser.stats.songsPlayed
        };
    }
    
    // Theme Management
    toggleTheme() {
        const currentTheme = this.currentUser.preferences.theme;
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.currentUser.preferences.theme = newTheme;
        this.saveUser();
        document.body.classList.toggle('light-theme', newTheme === 'light');
        this.showNotification(`Theme changed to ${newTheme}`, 'success');
    }
}

// Mock Data
const mockSongs = [
    { id: 'song1', title: 'Summer Vibes', artist: 'Local Artist 1', duration: '3:24', genre: 'Pop' },
    { id: 'song2', title: 'Night Drive', artist: 'Indie Band', duration: '4:15', genre: 'Electronic' },
    { id: 'song3', title: 'Morning Coffee', artist: 'Folk Singer', duration: '2:58', genre: 'Indie' },
    { id: 'song4', title: 'Electric Dreams', artist: 'Electronic', duration: '3:48', genre: 'Electronic' },
    { id: 'song5', title: 'Folk Tales', artist: 'Folk Singer', duration: '5:02', genre: 'Folk' }
];

const mockArtists = [
    { id: 'artist1', name: 'Local Artist 1', followers: 2300, genre: 'Pop' },
    { id: 'artist2', name: 'Indie Band', followers: 1800, genre: 'Indie' },
    { id: 'artist3', name: 'DJ Remix', followers: 3100, genre: 'Electronic' },
    { id: 'artist4', name: 'Folk Singer', followers: 956, genre: 'Folk' }
];

const mockRadioStations = [
    { id: 'radio1', name: 'College Radio', category: 'College', listeners: 1200, live: true },
    { id: 'radio2', name: 'City Radio', category: 'City', listeners: 856, live: true },
    { id: 'radio3', name: 'Indie Radio', category: 'Indie', listeners: 2100, live: true }
];

// Initialize App
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new SurSangamApp();
    
    // Make app globally available
    window.SurSangamApp = app;
    window.mockSongs = mockSongs;
    window.mockArtists = mockArtists;
    window.mockRadioStations = mockRadioStations;
});

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SurSangamApp, mockSongs, mockArtists, mockRadioStations };
}
