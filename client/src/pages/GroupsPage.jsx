import { useState } from 'react'
import { Link as RouterLink } from 'react-router'
import {
  Box,
  Button,
  Card,
  IconButton,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'
import CreateNewFolderIcon from '@mui/icons-material/CreateNewFolder'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import FolderIcon from '@mui/icons-material/Folder'
import DeleteGroupDialog from '../components/DeleteGroupDialog'
import EmptyState from '../components/EmptyState'
import ErrorState from '../components/ErrorState'
import GroupDialog from '../components/GroupDialog'
import ListSkeleton from '../components/ListSkeleton'
import StatusSnackbar from '../components/StatusSnackbar'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useFetch } from '../hooks/useFetch'
import { GROUPS_PATH, createGroup, deleteGroup, renameGroup } from '../api/groups'

function GroupsPage() {
  const { response, loading, error, retry, reload } = useFetch(GROUPS_PATH)
  const [creating, setCreating] = useState(false)
  const [renaming, setRenaming] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [message, setMessage] = useState(null)

  const groups = response?.data ?? []

  useDocumentTitle('Groups')

  const handleCreate = async (name) => {
    await createGroup(name)
    setCreating(false)
    setMessage({ severity: 'success', text: `Group ${name} created` })
    reload()
  }

  const handleRename = async (name) => {
    await renameGroup(renaming.id, name)
    setRenaming(null)
    setMessage({ severity: 'success', text: `Group renamed to ${name}` })
    reload()
  }

  const handleDelete = async (moveTo) => {
    await deleteGroup(deleting.id, moveTo)
    setMessage({ severity: 'success', text: `Group ${deleting.name} deleted` })
    setDeleting(null)
    reload()
  }

  return (
    <Stack spacing={3}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Box>
          <Typography variant="h1" sx={{ mb: 1 }}>
            Location groups
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>
            Organise your favourites into groups such as Home or Trips.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<CreateNewFolderIcon />}
          onClick={() => setCreating(true)}
          sx={{ alignSelf: { xs: 'flex-start', sm: 'center' }, flexShrink: 0 }}
        >
          New group
        </Button>
      </Stack>

      {loading && <ListSkeleton rows={3} />}

      {error && <ErrorState title="We could not load your groups" message={error.message} onRetry={retry} />}

      {response && groups.length === 0 && (
        <EmptyState
          icon={<FolderIcon />}
          title="No groups yet"
          description="Create a group, then assign favourites to it from the Favourites page."
        >
          <Button component={RouterLink} to="/favourites" variant="outlined">
            Open favourites
          </Button>
        </EmptyState>
      )}

      {groups.length > 0 && (
        <Card>
          <List disablePadding>
            {groups.map((group, index) => (
              <ListItem
                key={group.id}
                divider={index < groups.length - 1}
                secondaryAction={
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Tooltip title="Rename">
                      <IconButton aria-label={`Rename ${group.name}`} onClick={() => setRenaming(group)}>
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton aria-label={`Delete ${group.name}`} onClick={() => setDeleting(group)}>
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                }
              >
                <ListItemIcon>
                  <FolderIcon color="primary" />
                </ListItemIcon>
                <ListItemText
                  primary={group.name}
                  secondary={`${group.locationCount} ${group.locationCount === 1 ? 'location' : 'locations'}`}
                />
              </ListItem>
            ))}
          </List>
        </Card>
      )}

      {creating && (
        <GroupDialog title="New group" submitLabel="Create" onSubmit={handleCreate} onClose={() => setCreating(false)} />
      )}

      {renaming && (
        <GroupDialog
          title={`Rename ${renaming.name}`}
          initialName={renaming.name}
          submitLabel="Save"
          onSubmit={handleRename}
          onClose={() => setRenaming(null)}
        />
      )}

      {deleting && (
        <DeleteGroupDialog group={deleting} groups={groups} onConfirm={handleDelete} onClose={() => setDeleting(null)} />
      )}

      <StatusSnackbar message={message} onClose={() => setMessage(null)} />
    </Stack>
  )
}

export default GroupsPage
