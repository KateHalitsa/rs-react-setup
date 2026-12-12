type Props = {
  shouldThrow: boolean;
};

export function ErrorTestComponent({ shouldThrow }: Props) {
  if (shouldThrow) {
    throw new Error('Test error for Error Boundary');
  }

  return null;
}
