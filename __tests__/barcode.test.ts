import { cleanBarcode, isValidBarcode } from '../src/features/food/barcode';

describe('barcode helpers', () => {
  it('keeps digits only', () => {
    expect(cleanBarcode(' 8710-3980 00000 ')).toBe('8710398000000');
  });

  it.each(['12345678', '8710398000000', '12345678901234'])(
    'accepts %s',
    code => expect(isValidBarcode(code)).toBe(true),
  );

  it.each(['', '1234567', '123456789012345'])('rejects %s', code =>
    expect(isValidBarcode(code)).toBe(false),
  );
});
