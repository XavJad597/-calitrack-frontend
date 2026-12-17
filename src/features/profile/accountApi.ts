import { request } from '../../api/client';

export const DELETE_CONFIRMATION_WORD = 'DELETE';

/** Removes the account and everything the user owns; the server insists on the word in the body. */
export const deleteAccount = () =>
  request<void>('/api/account', {
    method: 'DELETE',
    body: { confirmation: DELETE_CONFIRMATION_WORD },
  });
