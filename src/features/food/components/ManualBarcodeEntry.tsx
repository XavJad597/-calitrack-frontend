import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../../components/Button';
import { TextField } from '../../../components/TextField';
import { theme } from '../../../theme/theme';
import { cleanBarcode, isValidBarcode } from '../barcode';

type ManualBarcodeEntryProps = {
  disabled: boolean;
  onSubmit: (code: string) => void;
};

/** "Type barcode instead": a link that expands into a digits-only field. */
export function ManualBarcodeEntry({
  disabled,
  onSubmit,
}: ManualBarcodeEntryProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const code = cleanBarcode(text);

  if (!open) {
    return (
      <Button
        variant="text"
        title="Type barcode instead"
        onPress={() => setOpen(true)}
      />
    );
  }

  return (
    <View style={styles.form}>
      <TextField
        label="Barcode"
        value={text}
        onChangeText={value => setText(cleanBarcode(value))}
        keyboardType="number-pad"
        maxLength={14}
        hint="8 to 14 digits, printed under the bars"
        autoFocus
      />
      <Button
        title="Look up"
        disabled={disabled || !isValidBarcode(code)}
        onPress={() => onSubmit(code)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: theme.spacing.md,
  },
});
