import { ApiError } from './ApiError';
import { readMessage } from './readMessage';

describe('readMessage', () => {
  it('returns the message', () => {
    expect(readMessage({ message: 'Hello' })).toBe('Hello');
  });

  it.each([null, undefined, 'text', {}, { message: 7 }, { message: '  ' }])(
    'rejects %j',
    (body) => {
      expect(() => readMessage(body)).toThrow(ApiError);
    },
  );
});
