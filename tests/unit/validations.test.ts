import { describe, expect, it } from 'vitest';
import { contactSchema, equipmentSchema, loginSchema } from '@/validations';
import { slugify } from '@/lib/utils';

describe('Zod validation schemas', () => {
  it('validates login credentials', () => {
    expect(loginSchema.safeParse({ email: 'bad', password: '123' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'admin@demo.test', password: 'Password@123' }).success).toBe(true);
  });

  it('validates contact inquiry submissions', () => {
    expect(
      contactSchema.safeParse({
        fullName: 'Dr. Kavita Iyer',
        email: 'kavita@demo.edu',
        subject: 'Research Access',
        message: 'Requesting publicly documented heritage timeline information.',
      }).success,
    ).toBe(true);

    expect(
      contactSchema.safeParse({
        fullName: 'A',
        email: 'invalid',
        subject: 'Hi',
        message: 'Short',
      }).success,
    ).toBe(false);
  });

  it('validates equipment payloads with UUID foreign keys', () => {
    const valid = equipmentSchema.safeParse({
      branchId: '11111111-1111-4111-8111-111111111111',
      categoryId: '22222222-2222-4222-8222-222222222222',
      name: 'INS Vikrant (IAC-1)',
      designation: 'Indigenous Aircraft Carrier',
      originCountry: 'India',
      manufacturer: 'Cochin Shipyard Limited',
      summary: 'India’s first indigenously designed and constructed aircraft carrier.',
      description: 'Commissioned in 2022, symbolizing maritime self-reliance and engineering.',
      imageUrl: '/images/branch-navy.jpg',
      specifications: { Builder: 'CSL Kochi' },
    });
    expect(valid.success).toBe(true);
  });

  it('creates clean URL slugs', () => {
    expect(slugify('INS Vikrant (IAC-1)!')).toBe('ins-vikrant-iac-1');
  });
});
