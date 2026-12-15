/**
 * Native handle to an asynchronous HTTP operation, returned by {@link net.RequestAsync} or {@link net.DownloadAsync}.<br>
 * The operation belongs to the script context that created it. Dropping the JavaScript reference or collecting the wrapper does not cancel the operation. The task is not a structured-clone value; keep it in its owning context and send ordinary response data to other contexts if needed.<br>
 * Always handle {@link NetworkTask#Result Result}, even when cancellation is intentional. No global completion callback is used.
 *
 * @constructor
 * @hideconstructor
 * @worker
 */
function NetworkTask() {
    /**
     * Promise for the operation's result. Resolves to a {@link NetworkResponse} for RequestAsync or a {@link NetworkDownloadResponse} for DownloadAsync.<br>
     * Cancellation rejects with an Error whose <b>name</b> is <b>AbortError</b>. Other native operation failures reject with <b>NetworkError</b>. Both include a numeric <b>Status</b> property (0 when no HTTP status is available). If OnProgress throws, the Promise rejects with the thrown value instead.<br>
     * A final native State can be visible before this Promise settles. Use Result as the authoritative completion notification in JavaScript; State describes the native operation, not the success of JavaScript progress handling.
     *
     * @type {Promise.<(NetworkResponse|NetworkDownloadResponse)>}
     * @readonly
     * @worker
     */
    this.Result = undefined;

    /**
     * Current native operation state.
     * <table>
     * <thead><tr><th>Value</th><th>Description</th></tr></thead>
     * <tbody>
     * <tr><td><b>pending</b></td><td>Waiting for execution.</td></tr>
     * <tr><td><b>running</b></td><td>Executing, including the final non-cancellable file commit.</td></tr>
     * <tr><td><b>aborting</b></td><td>Cancellation requested, not yet finished.</td></tr>
     * <tr><td><b>completed</b></td><td>Native operation completed successfully.</td></tr>
     * <tr><td><b>failed</b></td><td>Native operation failed.</td></tr>
     * <tr><td><b>aborted</b></td><td>Native operation cancelled.</td></tr>
     * </tbody>
     * </table>
     *
     * @type {string}
     * @readonly
     * @worker
     */
    this.State = '';

    /**
     * Requests cancellation of this operation without blocking the caller. A cancelled queued task does not open a connection; an active transfer is cancelled cooperatively by the native HTTP client. DNS resolution, connection setup or a stalled transfer can delay cancellation.<br>
     * Once the final file commit has begun or the native operation has finished, cancellation is no longer accepted. A successful return does not mean the operation has already stopped; wait for {@link NetworkTask#Result Result} to settle.
     *
     * @return {boolean} true if this call accepted the cancellation request; false if cancellation was already requested, the operation has finished or file commit has begun.
     * @example
     * if (task.Abort()) console.log('Cancellation requested');
     * // Handle the Result Promise regardless of the return value.
     * @worker
     */
    this.Abort = function () { };
}
