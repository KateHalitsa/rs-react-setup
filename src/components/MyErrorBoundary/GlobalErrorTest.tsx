type Props = {
  shouldThrow: boolean;
};

export function GlobalErrorTest({ shouldThrow }: Props) {
  if (shouldThrow) {
    throw new Error('Test global Error Boundary');
  }

  return null;
}
