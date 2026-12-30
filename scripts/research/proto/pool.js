// Prototype, part 1: the candidate pool as it would be after dropping the hosts
// that no longer serve (mirroraliov answers 403, mirrorhwov doesn't resolve,
// mirrorhw redirects to a third-party host) and adding the mirrors that do.
// Load before the build.
(function (root) {
  "use strict";
  try {
    root.localStorage.setItem("biliAccelerator.config.v2", JSON.stringify({
      schemaVersion: 4,
      candidatePool: ["mirrorcosov", "mirrorali", "mirrorbos", "mirror14b", "mirror08c", "mirrorcos"]
        .map((h) => "upos-sz-" + h + ".bilivideo.com").concat("upos-tf-all-hw.bilivideo.com", "upos-tf-all-tx.bilivideo.com")
    }));
  } catch (_) {}
})(window);
