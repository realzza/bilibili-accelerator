// Prototype, part 2: a fragment that is arriving isn't thrown away. The player
// gives a whole fragment 5 to 10 s, whatever its size; a 4K one is 12-19 MB, so
// on a 20 Mbps line it is cut off near the end and starts again from nothing.
// The engine already watches for a host that is too slow, so for large
// fragments the total timeout can be long. Load after the build.
(function (root) {
  "use strict";
  const P = root.XMLHttpRequest.prototype;
  const send = P.send;
  const setRequestHeader = P.setRequestHeader;
  P.setRequestHeader = function (name, value) {
    if (/^range$/i.test(name)) { const m = /(\d+)-(\d+)/.exec(value); this.__liftSize = m ? m[2] - m[1] + 1 : 0; }
    return setRequestHeader.apply(this, arguments);
  };
  P.send = function () {
    if (this.__liftSize >= 2 * 1024 * 1024 && this.timeout > 0) { this.timeout = Math.max(this.timeout, 30000); }
    return send.apply(this, arguments);
  };
})(window);
