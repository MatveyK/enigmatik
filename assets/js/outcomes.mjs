function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("enigmatik", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("outcomes");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Without a submission this only reads. Concurrent submissions share the first committed result.
export async function readOrRecordOutcome(storyId, submittedOutcome) {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const mode = submittedOutcome === undefined ? "readonly" : "readwrite";
      const transaction = db.transaction("outcomes", mode);
      const outcomes = transaction.objectStore("outcomes");
      const read = outcomes.get(storyId);
      read.onsuccess = () => {
        if (read.result === undefined && submittedOutcome !== undefined) {
          outcomes.add(submittedOutcome, storyId);
        }
      };
      transaction.oncomplete = () => resolve(read.result ?? submittedOutcome);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}
