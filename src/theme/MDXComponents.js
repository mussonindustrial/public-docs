import React from 'react';
// Importing the original mapper + our components according to the Docusaurus doc
import MDXComponents from '@theme-original/MDXComponents';
import APITable from '@site/src/components/APITable';
import Button from '@site/src/components/Button';
import DocCardList from '@theme/DocCardList';
import ModuleDownload from '@site/src/embr/components/ModuleDownload';
import LicensePurchase from '@site/src/embr/components/LicensePurchase';
import ComponentProperties from '@site/src/embr/components/ComponentReference/ComponentProperties';
import ComponentEvents from '@site/src/embr/components/ComponentReference/ComponentEvents';
import ComponentVariants from '@site/src/embr/components/ComponentReference/ComponentVariants';
import ScriptFunction from '@site/src/embr/components/ScriptFunction';
import ExpressionFunction from '@site/src/embr/components/ExpressionFunction';

export default {
  // Reusing the default mapping
  ...MDXComponents,
  APITable,
  Button,
  DocCardList,
  ModuleDownload,
  LicensePurchase,
  ComponentProperties,
  ComponentEvents,
  ComponentVariants,
  ScriptFunction,
  ExpressionFunction
};