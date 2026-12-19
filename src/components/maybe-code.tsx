import { t } from '@lingui/core/macro';
import { PulpCodeBlock } from './pulp-code-block';

// a code block for an optional value, "None" when there is nothing to show
export const MaybeCode = ({
  code,
  filename,
}: {
  code: string;
  filename: string;
}) =>
  code ? <PulpCodeBlock code={code} filename={filename} /> : <>{t`None`}</>;
