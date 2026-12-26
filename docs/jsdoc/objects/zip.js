/**
 * Created by {@link zip.Create} or {@link zip.Open}. Editing methods return the same archive for method chaining.
 * Edits are queued in call order. {@link ZipArchive#Count Count}, {@link ZipArchive#GetEntry GetEntry},
 * {@link ZipArchive#GetEntries GetEntries}, reads, tests and extraction use the last saved contents until
 * {@link ZipArchive#SaveAsync SaveAsync} succeeds. Each successful save replaces that snapshot and clears the queue.
 * <br>Paths are case-sensitive. Both slash styles are accepted. Absolute paths and parent traversal are rejected.
 * Patterns match entire paths. A single star matches any characters within one component, a question mark matches
 * one character, and a double star as a separate component matches zero or more levels.
 * A trailing slash selects a directory and its subtree. An array matches any of its patterns.
 * <br>Only one task can run per archive. Wait for {@link ZipTask#Result ZipTask.Result} before editing, closing or starting another task.
 * @constructor
 * @hideconstructor
 * @example
 * const archive = zip.Create().Add('readme.txt', 'Hello').Add('images/');
 * const task = archive.SaveAsync();
 * @worker
 */
function ZipArchive() {
    /**
     * Current filesystem path, or null for an in-memory archive.
     * @type {?string}
     * @readonly
     * @worker
     */
    this.Path = null;
    /**
     * Saved entries, including explicit directory entries.
     * @type {number}
     * @readonly
     * @worker
     */
    this.Count = 0;
    /**
     * Archive comment, including any pending edit. Up to 65,535 UTF-8 bytes.
     * @type {string}
     * @worker
     */
    this.Comment = '';
    /**
     * @type {boolean}
     * @readonly
     * @worker
     */
    this.IsBusy = false;
    /**
     * True if operations are queued or the comment changed.
     * @type {boolean}
     * @readonly
     * @worker
     */
    this.IsModified = false;
    /**
     * @type {boolean}
     * @readonly
     * @worker
     */
    this.IsClosed = false;

    /**
     * Lists saved entries in archive order. Editing returned metadata has no effect on the archive.
     * @param {(string|Array.<string>)=} [pattern="**"] One mask or a nonempty list of masks. By default, includes all saved entries.
     * @return {Array.<ZipEntry>}
     * @worker
     */
    this.GetEntries = function (pattern) { };

    /**
     * Looks up a saved entry. When names repeat, the first matching entry wins. Use an index to select a specific occurrence.
     * @param {string|number} path_or_index
     * @return {?ZipEntry} Null if missing.
     * @worker
     */
    this.GetEntry = function (path_or_index) { };

    /**
     * Reads a complete file synchronously. Use {@link ZipArchive#ExtractAsync ExtractAsync} to stream large files to disk.
     * @param {string|number} path_or_index
     * @param {number=} [codepage=65001] Defaults to UTF-8. Use 0 for automatic detection.
     * @return {string}
     * @worker
     */
    this.ReadText = function (path_or_index, codepage) { };

    /**
     * Reads a complete file synchronously.
     * @param {string|number} path_or_index
     * @return {Uint8Array}
     * @worker
     */
    this.ReadBinary = function (path_or_index) { };

    /**
     * Queues data from memory. Strings are encoded and binary data is copied when you call this method.
     * Use {@link ZipArchive#AddFile AddFile} to read a file from disk.
     * @param {string} path Relative path inside the archive. End it with a slash to add a directory.
     * @param {(string|Uint8Array)=} [data=undefined] Required for files. Use an empty string for a zero-byte file. Omit <b>data</b> for a directory.
     * @param {ZipAddOptions=} [options=undefined] Entry settings. {@link ZipAddOptions.Codepage Codepage} and {@link ZipAddOptions.WriteBOM WriteBOM} apply only to strings.
     * @return {ZipArchive} The same instance for method chaining.
     * @example
     * archive.Add('readme.txt', 'Hello').Add('empty/');
     * @worker
     * @chainable
     */
    this.Add = function (path, data, options) { };

    /**
     * Queues a file from disk. {@link ZipArchive#SaveAsync SaveAsync} reads the file. You can pass <b>options</b> in place of <b>path</b>.
     * @param {string} filename Source file on disk.
     * @param {string=} [path=""] Relative path inside the archive. An empty string uses the source file name at the archive root.
     * @param {ZipAddOptions=} [options=undefined] Only {@link ZipAddOptions.Overwrite Overwrite} and {@link ZipAddOptions.Level Level} apply.
     * @return {ZipArchive} The same instance for method chaining.
     * @example
     * archive.AddFile('D:\\Music\\cover.jpg', 'images/front.jpg');
     * @worker
     * @chainable
     */
    this.AddFile = function (filename, path, options) { };

    /**
     * Queues the contents of a directory. {@link ZipArchive#SaveAsync SaveAsync} walks it recursively and skips links.
     * Later {@link ZipArchive#Remove Remove} calls can exclude files before compression. You can pass <b>options</b> in place of <b>path</b>.
     * @param {string} folder Source directory on disk.
     * @param {string=} [path=""] Destination prefix. An empty string places the contents at the archive root.
     * @param {ZipAddOptions=} [options=undefined] Only {@link ZipAddOptions.Overwrite Overwrite} and {@link ZipAddOptions.Level Level} apply.
     * @return {ZipArchive} The same instance for method chaining.
     * @worker
     * @chainable
     */
    this.AddFolder = function (folder, path, options) { };

    /**
     * Removes matches at this point in the queue. Missing entries are ignored. A numeric index refers to a saved entry.
     * @param {string|Array.<string>|number} pattern_or_index
     * @return {ZipArchive} The same instance for method chaining.
     * @worker
     * @chainable
     */
    this.Remove = function (pattern_or_index) { };

    /**
     * Renames a file or moves a subtree when both paths end in a slash. An index selects just one entry.
     * A missing source path or a directory target without a trailing slash fails at save time.
     * @param {string|number} path_or_index
     * @param {string} new_path
     * @param {boolean=} [overwrite=undefined] Inherits {@link ZipOptions.Overwrite ZipOptions.Overwrite} (true by default). When false, conflicting entries keep their names.
     * @return {ZipArchive} The same instance for method chaining.
     * @worker
     * @chainable
     */
    this.Rename = function (path_or_index, new_path, overwrite) { };

    /**
     * Clears queued edits and restores the saved comment.
     * @return {ZipArchive} The same instance for method chaining.
     * @worker
     * @chainable
     */
    this.DiscardChanges = function () { };

    /**
     * Applies edits in the background. Existing entries are copied without recompression. File output is staged next to the
     * destination and replaced after checking the new directory. Failure or cancellation before replacement keeps the old file and queued edits.
     * The successful destination becomes the new source. You can pass <b>options</b> in place of <b>destination</b>.
     * If another {@link ZipArchive} replaces the source, saving a stale copy fails even with {@link ZipTaskOptions.Overwrite Overwrite} enabled.
     * Reopen the updated archive and reapply your edits before retrying.
     * @param {?string=} [destination=undefined] Omit to save to the current file or to memory if {@link ZipArchive#Path Path} is <b>null</b>. Pass <b>null</b> to force memory output.
     * @param {ZipTaskOptions=} [options=undefined] Only {@link ZipTaskOptions.Overwrite Overwrite} and {@link ZipTaskOptions.OnProgress OnProgress} apply.
     * @return {ZipTask} {@link ZipTask#Result ZipTask.Result} resolves to a <b>Uint8Array</b> for memory output or <b>undefined</b> for a file.
     * @worker
     */
    this.SaveAsync = function (destination, options) { };

    /**
     * Streams selected saved files to disk. Completed files remain if the operation is cancelled. Links are rejected.
     * You can pass <b>options</b> in place of <b>pattern</b>. With {@link ZipTaskOptions.Flatten Flatten} enabled, {@link ZipTaskOptions.Overwrite Overwrite} also controls duplicate base names.
     * @param {string} destination
     * @param {(string|Array.<string>)=} [pattern="**"] One mask or a nonempty list of masks. By default, extracts all saved entries.
     * @param {ZipTaskOptions=} [options=undefined] Extraction settings and progress callback.
     * @return {ZipTask} {@link ZipTask#Result ZipTask.Result} resolves to <b>undefined</b>.
     * @worker
     */
    this.ExtractAsync = function (destination, pattern, options) { };

    /**
     * Reads and verifies saved files in the background without extracting them.
     * @param {ZipTaskOptions=} [options=undefined] Only {@link ZipTaskOptions.OnProgress OnProgress} applies.
     * @return {ZipTask} {@link ZipTask#Result ZipTask.Result} resolves to <b>true</b> on success and rejects on failure.
     * @worker
     */
    this.TestAsync = function (options) { };

    /**
     * Releases saved data and discards pending changes. Calling again is harmless.
     * @worker
     */
    this.Close = function () { };
}

/**
 * Returned by {@link ZipArchive#SaveAsync ZipArchive.SaveAsync}, {@link ZipArchive#ExtractAsync ZipArchive.ExtractAsync} and {@link ZipArchive#TestAsync ZipArchive.TestAsync}. Keep this object in the creating script.
 * Dropping the reference does not cancel a task. Always handle {@link ZipTask#Result Result}, including when cancelling.
 * @constructor
 * @hideconstructor
 * @worker
 */
function ZipTask() {
    /**
     * Resolves on completion. Rejects on failure or cancellation. A cancellation error has the name <b>AbortError</b>.
     * @type {Promise.<(Uint8Array|boolean|undefined)>}
     * @readonly
     * @worker
     */
    this.Result = undefined;
    /**
     * "pending", "running", "aborting", "aborted", "completed" or "failed".
     * @type {string}
     * @readonly
     * @worker
     */
    this.State = undefined;
    /**
     * Requests cooperative cancellation. Wait for {@link ZipTask#Result Result} before reusing the archive.
     * @return {boolean} False if cancellation was already requested, the operation is finishing or it has already failed.
     * @worker
     */
    this.Abort = function () { };
}
