/**
 * SAM Audio Extension - ExtendScript Layer
 * Handles Premiere Pro API interactions
 */

// Suppress warnings in Premiere
#target premierepro
#include "json2.js"

/**
 * Export selected audio clip to temporary WAV file
 * @returns {Object} Result with audioPath and outputDir
 */
function exportSelectedAudio() {
    try {
        var sequence = app.project.activeSequence;

        if (!sequence) {
            return JSON.stringify({
                error: "No active sequence. Please open a sequence."
            });
        }

        // Get selected clips
        var selectedClips = sequence.getSelection();

        if (selectedClips.length === 0) {
            return JSON.stringify({
                error: "No clip selected. Please select an audio clip in the timeline."
            });
        }

        // Get first selected clip
        var clip = selectedClips[0];

        // Check if clip has audio
        var audioTrackItem = null;

        // Search for audio in audio tracks
        for (var i = 0; i < sequence.audioTracks.numTracks; i++) {
            var track = sequence.audioTracks[i];

            for (var j = 0; j < track.clips.numItems; j++) {
                var trackClip = track.clips[j];

                // Check if this is the selected clip
                if (trackClip.projectItem && clip.projectItem &&
                    trackClip.projectItem.nodeId === clip.projectItem.nodeId) {
                    audioTrackItem = trackClip;
                    break;
                }
            }

            if (audioTrackItem) break;
        }

        if (!audioTrackItem) {
            return JSON.stringify({
                error: "Selected clip has no audio. Please select an audio clip."
            });
        }

        // Get project item
        var projectItem = audioTrackItem.projectItem;

        if (!projectItem) {
            return JSON.stringify({
                error: "Could not access clip project item."
            });
        }

        // Get audio file path
        var audioPath = projectItem.getMediaPath();

        if (!audioPath) {
            return JSON.stringify({
                error: "Could not get audio file path."
            });
        }

        // Create temp directory for output
        var tempDir = Folder.temp.fsName + "/SAMAudio";
        var tempFolder = new Folder(tempDir);

        if (!tempFolder.exists) {
            tempFolder.create();
        }

        // Return paths
        return JSON.stringify({
            audioPath: audioPath,
            outputDir: tempDir,
            clipName: projectItem.name,
            trackIndex: i
        });

    } catch (e) {
        return JSON.stringify({
            error: "Error exporting audio: " + e.toString()
        });
    }
}

/**
 * Preview audio file
 * @param {string} audioPath - Path to audio file
 * @returns {boolean} Success
 */
function previewAudio(audioPath) {
    try {
        // Import to project (but not timeline) for preview
        var project = app.project;

        // Import the file
        var imported = project.importFiles([audioPath], false, project.rootItem, false);

        if (imported && imported.length > 0) {
            var projectItem = imported[0];

            // Open in source monitor for preview
            app.sourceMonitor.openProjectItem(projectItem);
            app.sourceMonitor.play(1.0); // Play at normal speed

            return true;
        }

        return false;

    } catch (e) {
        $.writeln("Preview error: " + e.toString());
        return false;
    }
}

/**
 * Stop preview playback
 * @returns {boolean} Success
 */
function stopPreview() {
    try {
        app.sourceMonitor.pause();
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * Import processed audio files to timeline
 * @param {string} dataJSON - JSON string with targetPath and residualPath
 * @returns {Object} Result
 */
function importProcessedAudio(dataJSON) {
    try {
        var data = JSON.parse(dataJSON);
        var sequence = app.project.activeSequence;

        if (!sequence) {
            return JSON.stringify({
                success: false,
                error: "No active sequence"
            });
        }

        // Get selected clip to determine position
        var selectedClips = sequence.getSelection();

        if (selectedClips.length === 0) {
            return JSON.stringify({
                success: false,
                error: "No clip selected"
            });
        }

        var selectedClip = selectedClips[0];

        // Import files to project
        var project = app.project;
        var filesToImport = [];

        if (data.targetPath) {
            filesToImport.push(data.targetPath);
        }

        if (data.residualPath) {
            filesToImport.push(data.residualPath);
        }

        if (filesToImport.length === 0) {
            return JSON.stringify({
                success: false,
                error: "No files to import"
            });
        }

        // Import files
        var imported = project.importFiles(filesToImport, false, project.rootItem, false);

        if (!imported || imported.length === 0) {
            return JSON.stringify({
                success: false,
                error: "Failed to import files"
            });
        }

        // Find the original audio track
        var targetTrackIndex = -1;

        for (var i = 0; i < sequence.audioTracks.numTracks; i++) {
            var track = sequence.audioTracks[i];

            for (var j = 0; j < track.clips.numItems; j++) {
                var clip = track.clips[j];

                if (clip.projectItem && selectedClip.projectItem &&
                    clip.projectItem.nodeId === selectedClip.projectItem.nodeId) {
                    targetTrackIndex = i;
                    break;
                }
            }

            if (targetTrackIndex >= 0) break;
        }

        if (targetTrackIndex < 0) {
            return JSON.stringify({
                success: false,
                error: "Could not find original clip track"
            });
        }

        // Get clip start time
        var startTime = selectedClip.start.ticks;

        // Add new audio tracks if needed
        var tracksNeeded = imported.length;
        var currentTracks = sequence.audioTracks.numTracks;
        var tracksToAdd = Math.max(0, (targetTrackIndex + tracksNeeded + 1) - currentTracks);

        for (var k = 0; k < tracksToAdd; k++) {
            sequence.audioTracks.addTrack();
        }

        // Insert clips into new tracks
        var insertedCount = 0;

        for (var m = 0; m < imported.length; m++) {
            var projectItem = imported[m];
            var newTrackIndex = targetTrackIndex + m + 1;

            // Get the track
            var audioTrack = sequence.audioTracks[newTrackIndex];

            if (audioTrack) {
                // Insert clip at same start time as original
                audioTrack.insertClip(projectItem, startTime);
                insertedCount++;
            }
        }

        return JSON.stringify({
            success: true,
            imported: insertedCount
        });

    } catch (e) {
        return JSON.stringify({
            success: false,
            error: "Import error: " + e.toString()
        });
    }
}

/**
 * Get Premiere Pro version info
 * @returns {string} Version info
 */
function getPremiereInfo() {
    return JSON.stringify({
        version: app.version,
        appName: app.appName
    });
}
