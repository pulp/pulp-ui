import { msg, t } from '@lingui/core/macro';
import { PythonDistributionAPI } from 'src/api/python-distribution';
import { PythonRepositoryAPI } from 'src/api/python-repository';
import { DeleteRepositoryModal } from 'src/components';
import {
  handleHttpError,
  parsePulpIDFromURL,
  taskAlert,
  waitForTaskUrl,
} from 'src/utilities';
import { Action } from './action';

export const pythonRepositoryDeleteAction = Action({
  title: msg`Delete`,
  modal: ({ addAlert, listQuery, setState, state }) =>
    state.deleteModalOpen ? (
      <DeleteRepositoryModal
        closeAction={() => setState({ deleteModalOpen: null })}
        deleteAction={() =>
          deleteRepository(state.deleteModalOpen, {
            addAlert,
            listQuery,
            setState,
          })
        }
        name={state.deleteModalOpen.name}
      />
    ) : null,
  onClick: (
    { name, id, pulp_href }: { name: string; id?: string; pulp_href?: string },
    { setState },
  ) =>
    setState({
      deleteModalOpen: {
        pulpId: id || parsePulpIDFromURL(pulp_href),
        name,
        pulp_href,
      },
    }),
});

const DISTRIBUTION_PAGE_SIZE = 100;

// A repository can be serving more distributions than a single page holds, and
// any the lookup misses are left pointing at a repository that no longer exists.
async function listDistributions(repository) {
  const distributions = [];
  let page = 1;
  let count = Infinity;

  while (distributions.length < count) {
    const { data } = await PythonDistributionAPI.list({
      repository,
      page,
      page_size: DISTRIBUTION_PAGE_SIZE,
    });

    // Also stops the loop should count ever disagree with what the pages return.
    if (!data.results?.length) {
      break;
    }

    distributions.push(...data.results);
    count = data.count;
    page++;
  }

  return distributions;
}

// Distributions go first and the repository only once they are all gone, so a
// failure part way never leaves a distribution serving a deleted repository.
// If they cannot even be listed, nothing is deleted.
async function deleteRepository(
  { name, pulp_href, pulpId },
  { addAlert, setState, listQuery },
) {
  const close = () => setState({ deleteModalOpen: null });

  let distributions;
  try {
    distributions = await listDistributions(pulp_href);
  } catch (e) {
    handleHttpError(
      t`Failed to list the distributions of repository ${name}, so nothing was deleted.`,
      close,
      addAlert,
    )(e);
    return;
  }

  const deleteDistribution = ({ name: distributionName, pulp_href }) =>
    PythonDistributionAPI.delete(parsePulpIDFromURL(pulp_href)).then(
      ({ data }) => {
        addAlert(
          taskAlert(
            data.task,
            t`Removal started for distribution ${distributionName}`,
          ),
        );
        return waitForTaskUrl(data.task);
      },
    );

  const results = await Promise.allSettled(
    distributions.map(deleteDistribution),
  );
  const failed = results.filter(
    (result): result is PromiseRejectedResult => result.status === 'rejected',
  );
  if (failed.length) {
    failed.forEach(({ reason }) =>
      handleHttpError(
        t`Failed to remove a distribution of repository ${name}, so the repository was not deleted.`,
        () => null,
        addAlert,
      )(reason),
    );
    close();
    listQuery();
    return;
  }

  try {
    const { data } = await PythonRepositoryAPI.delete(pulpId);
    addAlert(taskAlert(data.task, t`Removal started for repository ${name}`));
    await waitForTaskUrl(data.task);
  } catch (e) {
    handleHttpError(
      t`Failed to remove repository ${name}`,
      () => null,
      addAlert,
    )(e);
  }

  close();
  listQuery();
}
