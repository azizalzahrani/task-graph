import { Injectable } from '@angular/core';
import { initializeApp, FirebaseApp } from 'firebase/app';
import { 
  getFirestore, 
  Firestore, 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  query,
  orderBy,
  Timestamp
} from 'firebase/firestore';
import { from, Observable, throwError } from 'rxjs';
import { firebaseConfig } from '../config/firebase.config';
import { Project } from '../models/project-plan.model';

@Injectable({
  providedIn: 'root',
})
export class FirebaseService {
  private app: FirebaseApp | null = null;
  private db: Firestore | null = null;
  private readonly PROJECTS_COLLECTION = 'projects';
  private isConfigured = false;

  constructor() {
    try {
      // Check if Firebase is properly configured
      if (this.isFirebaseConfigured(firebaseConfig)) {
        this.app = initializeApp(firebaseConfig);
        this.db = getFirestore(this.app);
        this.isConfigured = true;
        console.log('Firebase initialized successfully');
      } else {
        console.warn('Firebase not configured. Using localStorage fallback. See README.md for setup instructions.');
      }
    } catch (error) {
      console.error('Failed to initialize Firebase:', error);
      console.warn('Firebase initialization failed. App will use localStorage only.');
    }
  }

  private isFirebaseConfigured(config: any): boolean {
    return config.apiKey && 
           config.apiKey !== 'YOUR_API_KEY' && 
           !config.apiKey.includes('YOUR_');
  }

  private checkFirebase(): Observable<never> | null {
    if (!this.isConfigured || !this.db) {
      return throwError(() => new Error('Firebase not configured'));
    }
    return null;
  }

  /**
   * Get all projects from Firestore
   */
  getAllProjects(): Observable<Project[]> {
    const error = this.checkFirebase();
    if (error) return error as Observable<Project[]>;

    const projectsRef = collection(this.db!, this.PROJECTS_COLLECTION);
    const q = query(projectsRef, orderBy('createdAt', 'desc'));
    
    const promise = getDocs(q).then(snapshot => {
      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data['name'],
          plan: data['plan']
        } as Project;
      });
    });

    return from(promise);
  }

  /**
   * Get a single project by ID
   */
  getProject(id: string): Observable<Project | null> {
    const error = this.checkFirebase();
    if (error) return error as Observable<Project | null>;

    const docRef = doc(this.db!, this.PROJECTS_COLLECTION, id);
    
    const promise = getDoc(docRef).then(docSnap => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          name: data['name'],
          plan: data['plan']
        } as Project;
      }
      return null;
    });

    return from(promise);
  }

  /**
   * Create a new project in Firestore
   */
  createProject(project: Project): Observable<void> {
    const error = this.checkFirebase();
    if (error) return error as Observable<void>;

    const docRef = doc(this.db!, this.PROJECTS_COLLECTION, project.id);
    
    const projectData = {
      name: project.name,
      plan: project.plan,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    };

    const promise = setDoc(docRef, projectData);
    return from(promise);
  }

  /**
   * Update an existing project in Firestore
   */
  updateProject(project: Project): Observable<void> {
    const error = this.checkFirebase();
    if (error) return error as Observable<void>;

    const docRef = doc(this.db!, this.PROJECTS_COLLECTION, project.id);
    
    const updateData = {
      name: project.name,
      plan: project.plan,
      updatedAt: Timestamp.now()
    };

    const promise = updateDoc(docRef, updateData);
    return from(promise);
  }

  /**
   * Delete a project from Firestore
   */
  deleteProject(id: string): Observable<void> {
    const error = this.checkFirebase();
    if (error) return error as Observable<void>;

    const docRef = doc(this.db!, this.PROJECTS_COLLECTION, id);
    const promise = deleteDoc(docRef);
    return from(promise);
  }
}
