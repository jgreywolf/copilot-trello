import { describe, it, expect } from 'vitest';
import Modal from './Modal.svelte';

describe('Modal Component', () => {
  it('should export Modal component', () => {
    expect(Modal).toBeDefined();
    expect(typeof Modal).toBe('function');
  });

  it('should be a valid Svelte component', () => {
    // Test component can be imported and has expected properties
    expect(Modal.name || Modal.constructor.name).toBeTruthy();
    expect(Modal).toBeTruthy();
  });
});
