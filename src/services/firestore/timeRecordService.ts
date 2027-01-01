import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy,
  limit,
  startAfter,
  where,
  type QueryDocumentSnapshot,
  Timestamp,
  doc,
  deleteDoc,
  updateDoc
} from 'firebase/firestore';
import { db } from '@root/firebase';
import type { TimeRecordDataForSave, TimeRecordFormData, TimeRecordDataForGet } from '../../types/TimeRecord';

export class timeRecordService {
  private static collection = 'timeRecords';

  // 時間記録を保存
  static async saveTimeRecord(data: TimeRecordFormData, userId: string): Promise<string> {
    try {
      const duration = Math.floor((data.endTime.getTime() - data.startTime.getTime()) / 1000);
      
      const timeRecord: Omit<TimeRecordDataForSave, 'id'> = {
        task: data.task,
        categoryId: data.categoryId,
        startTime: data.startTime,
        endTime: data.endTime,
        duration,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const userCollection = this.records(userId);
      const docRef = await addDoc(userCollection, {
        ...timeRecord,
        timestamp: Timestamp.fromDate(new Date())
      });
      return docRef.id;
    } catch (error) {
      console.error('Error saving time record:', error);
      throw new Error('時間記録の保存に失敗しました');
    }
  }

  private static records(userId: string) {
    return collection(db, this.collection, userId, 'records');
  }

  static async getPage(userId: string, cursor?: QueryDocumentSnapshot) {
    const pageSize = 30;
    const snapshot = await getDocs(query(
      this.records(userId),
      orderBy('startTime', 'desc'),
      ...(cursor ? [startAfter(cursor)] : []),
      limit(pageSize)
    ));
    return {
      records: snapshot.docs.map(toRecord),
      cursor: snapshot.size === pageSize ? snapshot.docs[pageSize - 1] : undefined,
    };
  }

  static async getInRange(userId: string, start: Date, end: Date) {
    // 期間の前から続く記録も含める。境界で接するだけの記録は除く。
    const snapshot = await getDocs(query(
      this.records(userId),
      where('endTime', '>', start),
      where('startTime', '<', end),
      orderBy('endTime'),
      orderBy('startTime')
    ));
    return snapshot.docs.map(toRecord);
  }

  static async getDateRange(userId: string) {
    const records = this.records(userId);
    const [first, last] = await Promise.all([
      getDocs(query(records, orderBy('startTime'), limit(1))),
      getDocs(query(records, orderBy('endTime', 'desc'), limit(1))),
    ]);
    const today = new Date();
    const minDate: Date = first.docs[0]?.get('startTime').toDate()
      ?? new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
    const maxDate: Date = last.docs[0]?.get('endTime').toDate()
      ?? new Date(today.getFullYear() + 1, today.getMonth(), today.getDate());
    minDate.setHours(0, 0, 0, 0);
    maxDate.setHours(23, 59, 59, 999);
    return { minDate, maxDate };
  }

  // 時間記録を更新
  static async updateTimeRecord(id: string, data: TimeRecordFormData, userId: string): Promise<void> {
    try {
      const duration = Math.floor((data.endTime.getTime() - data.startTime.getTime()) / 1000);
      
      const userCollection = this.records(userId);
      const docRef = doc(userCollection, id);
      
      await updateDoc(docRef, {
        task: data.task,
        categoryId: data.categoryId,
        startTime: data.startTime,
        endTime: data.endTime,
        duration,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error updating time record:', error);
      throw new Error('時間記録の更新に失敗しました');
    }
  }

  // 時間記録を削除
  static async deleteTimeRecord(id: string, userId: string): Promise<void> {
    try {
      const userCollection = this.records(userId);
      const docRef = doc(userCollection, id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error deleting time record:', error);
      throw new Error('時間記録の削除に失敗しました');
    }
  }

}

function toRecord(doc: QueryDocumentSnapshot) {
  return { ...doc.data(), id: doc.id } as TimeRecordDataForGet;
}
