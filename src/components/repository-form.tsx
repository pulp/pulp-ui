import { t } from '@lingui/core/macro';
import {
  ActionGroup,
  Button,
  Checkbox,
  Form,
  FormGroup,
  TextInput,
} from '@patternfly/react-core';
import { useEffect, useState } from 'react';
import { type AnsibleRepositoryType } from 'src/api';
import {
  FormFieldHelper,
  HelpButton,
  LazyDistributions,
  PulpLabels,
  Spinner,
  Typeahead,
} from 'src/components';
import {
  type ErrorMessagesType,
  errorMessage,
  plugin2api,
  pluginRepositoryBasePath,
} from 'src/utilities';

interface IProps {
  allowEditName: boolean;
  errorMessages: ErrorMessagesType;
  onCancel: () => void;
  onSave: ({ createDistribution }) => void;
  plugin: 'ansible' | 'deb' | 'file' | 'python' | 'rpm';
  repository: AnsibleRepositoryType;
  updateRepository: (r) => void;
}

export const RepositoryForm = ({
  allowEditName,
  errorMessages,
  onCancel,
  onSave,
  plugin,
  repository,
  updateRepository,
}: IProps) => {
  const requiredFields = [];
  const disabledFields = allowEditName ? [] : ['name'];

  const formGroup = (fieldName, label, helperText, children) => (
    <FormGroup
      key={fieldName}
      fieldId={fieldName}
      label={
        helperText ? (
          <>
            {label} <HelpButton content={helperText} />
          </>
        ) : (
          label
        )
      }
      isRequired={requiredFields.includes(fieldName)}
    >
      {children}
      <FormFieldHelper
        variant={fieldName in errorMessages ? 'error' : 'default'}
      >
        {errorMessages[fieldName]}
      </FormFieldHelper>
    </FormGroup>
  );
  const inputField = (fieldName, label, helperText, props) =>
    formGroup(
      fieldName,
      label,
      helperText,
      <TextInput
        validated={fieldName in errorMessages ? 'error' : 'default'}
        isRequired={requiredFields.includes(fieldName)}
        isDisabled={disabledFields.includes(fieldName)}
        id={fieldName}
        value={repository[fieldName] || ''}
        onChange={(_event, value) =>
          updateRepository({ ...repository, [fieldName]: value })
        }
        {...props}
      />,
    );
  const stringField = (fieldName, label, helperText?) =>
    inputField(fieldName, label, helperText, { type: 'text' });
  const numericField = (fieldName, label, helperText?) =>
    inputField(fieldName, label, helperText, { type: 'number' });

  const isValid = !requiredFields.find((field) => !repository[field]);

  const [createDistribution, setCreateDistribution] = useState(true);
  const [disabledDistribution, setDisabledDistribution] = useState(false);
  const onDistributionsLoad = (distroBasePath) => {
    if (distroBasePath) {
      setCreateDistribution(false);
      setDisabledDistribution(true);
    } else {
      setCreateDistribution(true);
      setDisabledDistribution(false);
    }
  };

  const [remotes, setRemotes] = useState(null);
  const [remotesError, setRemotesError] = useState(null);
  const loadRemotes = (name?) => {
    setRemotesError(null);
    const { RemoteAPI } = plugin2api(plugin);
    RemoteAPI.list(name ? { name__icontains: name } : {})
      .then(({ data }) =>
        setRemotes(data.results.map((r) => ({ ...r, id: r.pulp_href }))),
      )
      .catch((e) => {
        const { status, statusText } = e.response;
        setRemotes([]);
        setRemotesError(errorMessage(status, statusText));
      });
  };

  useEffect(() => loadRemotes(), []);

  useEffect(() => {
    // create
    if (!repository || !repository.name) {
      onDistributionsLoad(null);
      return;
    }

    pluginRepositoryBasePath(plugin, repository.name, repository.pulp_href)
      .catch(() => null)
      .then(onDistributionsLoad);
  }, [repository?.pulp_href]);

  const selectedRemote = remotes?.find?.(
    ({ pulp_href }) => pulp_href === repository?.remote,
  );

  return (
    <Form>
      {stringField('name', t`Name`)}
      {stringField('description', t`Description`)}
      {numericField(
        'retain_repo_versions',
        t`Retained number of versions`,
        t`In order to retain all versions, leave this field blank.`,
      )}
      {plugin === 'rpm' && (
        <>
          {numericField(
            'retain_package_versions',
            t`Versions kept per package`,
            t`How many versions of each package to keep; older ones are dropped on sync. Leave blank to keep all versions.`,
          )}
          {formGroup(
            'autopublish',
            t`Autopublish`,
            t`Create a publication for every new repository version, so distributions pointing at this repository always serve the latest content.`,
            <Checkbox
              id='autopublish'
              isChecked={!!repository['autopublish']}
              onChange={(_event, value) =>
                updateRepository({ ...repository, autopublish: value })
              }
              label={t`Publish new versions automatically`}
            />,
          )}
        </>
      )}

      {plugin === 'python' && (
        <>
          {formGroup(
            'allow_package_substitution',
            t`Allow package substitution`,
            t`Allow replacing an existing package with one that has the same filename but a different checksum. When off, any new repository version that would cause such a substitution is rejected, whether from sync, upload or modify.`,
            <Checkbox
              id='allow_package_substitution'
              isChecked={repository['allow_package_substitution'] !== false}
              onChange={(_event, value) =>
                updateRepository({
                  ...repository,
                  allow_package_substitution: value,
                })
              }
              label={t`Allow same-filename packages with different contents`}
            />,
          )}
          {formGroup(
            'error_on_reject',
            t`Fail on rejected packages`,
            t`When on, a rejected package fails the whole repository version and nothing is added. When off, rejected packages are skipped, the rest are added, and the skipped ones are listed in the task's progress report.`,
            <Checkbox
              id='error_on_reject'
              isChecked={repository['error_on_reject'] !== false}
              onChange={(_event, value) =>
                updateRepository({ ...repository, error_on_reject: value })
              }
              label={t`Fail the whole version if any package is rejected`}
            />,
          )}
        </>
      )}

      {formGroup(
        'distributions',
        t`Distributions`,
        t`Content in repositories without a distribution will not be visible to clients for sync, download or search.`,
        <>
          <LazyDistributions
            plugin={plugin}
            emptyText={t`None`}
            repositoryHref={repository.pulp_href}
          />
          <br />
          <Checkbox
            isChecked={createDistribution}
            isDisabled={disabledDistribution}
            onChange={(_event, value) => setCreateDistribution(value)}
            label={t`Create a "${repository.name}" distribution`}
            id='create_distribution'
          />
        </>,
      )}

      {formGroup(
        'pulp_labels',
        t`Labels`,
        t`Pulp labels in the form of 'key:value'.`,
        <>
          <div
            // prevents "N more" clicks from submitting the form
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <PulpLabels
              labels={repository.pulp_labels}
              updateLabels={(labels) =>
                updateRepository({ ...repository, pulp_labels: labels })
              }
            />
          </div>
        </>,
      )}

      {plugin === 'ansible' &&
        formGroup(
          // `private` is a pulp_ansible repository field; the file, deb and rpm
          // repository serializers have no such field
          'private',
          t`Make private`,
          t`Make the repository private.`,
          <Checkbox
            id='private'
            isChecked={repository.private}
            label={t`Make private`}
            onChange={(_event, value) =>
              updateRepository({ ...repository, private: value })
            }
          />,
        )}

      {formGroup(
        'remote',
        t`Remote`,
        t`Setting a remote allows a repository to sync from elsewhere.`,
        <>
          <div data-cy='remote'>
            {remotes ? (
              <Typeahead
                loadResults={loadRemotes}
                onClear={() =>
                  updateRepository({ ...repository, remote: null })
                }
                onSelect={(_event, value) =>
                  updateRepository({
                    ...repository,
                    remote: remotes.find(({ name }) => name === value)
                      ?.pulp_href,
                  })
                }
                placeholderText={t`Select a remote`}
                results={remotes}
                selections={
                  selectedRemote
                    ? [
                        {
                          name: selectedRemote.name,
                          id: selectedRemote.pulp_href,
                        },
                      ]
                    : []
                }
              />
            ) : null}
            {remotesError ? (
              <span
                style={{
                  color: 'var(--pf-v5-global--danger-color--200)',
                }}
              >
                {t`Failed to load remotes: ${remotesError}`}
              </span>
            ) : null}
            {!remotes && !remotesError ? <Spinner size='sm' /> : null}
          </div>
        </>,
      )}

      {errorMessages['__nofield'] ? (
        <span
          style={{
            color: 'var(--pf-v5-global--danger-color--200)',
          }}
        >
          {errorMessages['__nofield']}
        </span>
      ) : null}

      <ActionGroup key='actions'>
        <Button
          isDisabled={!isValid}
          key='confirm'
          variant='primary'
          onClick={() =>
            onSave({
              createDistribution,
            })
          }
        >
          {t`Save`}
        </Button>
        <Button key='cancel' variant='link' onClick={onCancel}>
          {t`Cancel`}
        </Button>
      </ActionGroup>
    </Form>
  );
};
