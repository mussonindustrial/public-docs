import React from 'react';
// Importing the original mapper + our components according to the Docusaurus doc
import MDXComponents from '@theme-original/MDXComponents';
import APITable from '@site/src/components/APITable';
import Button from '@site/src/components/Button';
import DocCardList from '@theme/DocCardList';
import ModuleDownload from '@site/src/embr/components/ModuleDownload';
import ComponentProperties from '@site/src/embr/components/ComponentReference/ComponentProperties';
import ComponentEvents from '@site/src/embr/components/ComponentReference/ComponentEvents';
import ComponentVariants from '@site/src/embr/components/ComponentReference/ComponentVariants';

export default {
  // Reusing the default mapping
  ...MDXComponents,
  APITable,
  Button,
  DocCardList,
  ModuleDownload,
  ComponentProperties,
  ComponentEvents,
  ComponentVariants
};