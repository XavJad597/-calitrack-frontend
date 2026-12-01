import React from 'react';
import type { Edge } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';
import { Screen } from './Screen';

export type PlaceholderLink = { label: string; onPress: () => void };

type PlaceholderScreenProps = {
  /** Screen id from Requirements/Screen designs, e.g. 'S04'. */
  code: string;
  title: string;
  purpose: string;
  links?: PlaceholderLink[];
  edges?: Edge[];
  children?: React.ReactNode;
};

/**
 * Temporary scaffold used until a screen is built. Shows which design spec
 * it belongs to and lets you click through the navigation map.
 */
export function PlaceholderScreen({
  code,
  title,
  purpose,
  links = [],
  edges,
  children,
}: PlaceholderScreenProps) {
  return (
    <Screen scroll edges={edges}>
      <AppText variant="caption" color="secondary">
        {code} · not built yet
      </AppText>
      <AppText variant="title">{title}</AppText>
      <Card>
        <AppText color="secondary">{purpose}</AppText>
      </Card>
      {children}
      {links.map(link => (
        <Button
          key={link.label}
          variant="secondary"
          title={link.label}
          onPress={link.onPress}
        />
      ))}
    </Screen>
  );
}
