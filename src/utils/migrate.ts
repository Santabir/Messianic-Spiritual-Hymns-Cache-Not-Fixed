import { doc, writeBatch } from 'firebase/firestore';
import { db } from '../config/firebase';

// Import your local JSON files
import hymnsJson from '../data/hymns.json';
import newHymnsJson from '../data/newhymns.json';
import notificationsJson from '../data/notifications.json';

export const uploadDataToFirebase = async () => {
  console.log("🚀 Starting Firebase Migration...");

  try {
    // 1. UPLOAD CATEGORIES
    // We will save the categories structure into a single metadata document
    const metadataRef = doc(db, 'metadata', 'hymns_categories');
    const batch = writeBatch(db);
    batch.set(metadataRef, { categories: hymnsJson.categories });
    await batch.commit();
    console.log("✅ Categories successfully uploaded!");

    // 2. UPLOAD MAIN HYMNS SONGS
    console.log(`⏳ Uploading ${hymnsJson.songs.length} main hymns...`);
    // Firestore batches are limited to 500 operations at a time
    let mainSongsBatch = writeBatch(db);
    let counter = 0;

    for (const song of hymnsJson.songs) {
      const songRef = doc(db, 'songs', song.id);
      mainSongsBatch.set(songRef, song);
      counter++;

      if (counter === 400) {
        await mainSongsBatch.commit();
        mainSongsBatch = writeBatch(db);
        counter = 0;
      }
    }
    if (counter > 0) {
      await mainSongsBatch.commit();
    }
    console.log("✅ Main hymns uploaded successfully!");

    // 3. UPLOAD NEW HYMNS SONGS
    console.log(`⏳ Uploading ${newHymnsJson.songs.length} new hymns...`);
    const newSongsBatch = writeBatch(db);
    for (const song of newHymnsJson.songs) {
      const songRef = doc(db, 'songs', song.id);
      newSongsBatch.set(songRef, song);
    }
    await newSongsBatch.commit();
    console.log("✅ New hymns uploaded successfully!");

    // 4. UPLOAD NOTIFICATIONS
    console.log("⏳ Uploading notifications...");
    const notificationBatch = writeBatch(db);
    
    // Checks if notifications file is an array or object structure
    const notificationsArray = Array.isArray(notificationsJson) 
      ? notificationsJson 
      : (notificationsJson as any).notifications || [];

    for (const notif of notificationsArray) {
      // Use an existing id or create one based on timestamp/title
      const notifId = notif.id || `notif_${new Date(notif.date).getTime() || Math.random().toString(36).substr(2, 9)}`;
      const notifRef = doc(db, 'notifications', notifId);
      notificationBatch.set(notifRef, notif);
    }
    await notificationBatch.commit();
    console.log("✅ Notifications uploaded successfully!");

    console.log("🎉 SUCCESS! All data has been perfectly migrated to Firestore!");
  } catch (error) {
    console.error("❌ Migration failed with error:", error);
  }
};