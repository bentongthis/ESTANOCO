import { useMemo, useState } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  CssBaseline,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  InputAdornment,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  TextField,
  ThemeProvider,
  Toolbar,
  Typography,
  createTheme,
} from '@mui/material'
import Alert from '@mui/material/Alert'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined'
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined'

const emptyForm = {
  studentId: '',
  name: '',
  email: '',
  major: '',
  year: '1',
  gpa: '',
  notes: '',
  status: 'Active',
  advisor: '',
}

const seedStudents = [
  {
    id: 'S-1001',
    studentId: 'S-1001',
    name: 'Avery Park',
    email: 'avery.park@estano.edu',
    major: 'Interaction Design',
    year: '2',
    gpa: '3.6',
    notes: 'Prefers morning labs',
    status: 'Active',
    advisor: 'Prof. James',
  },
  {
    id: 'S-1002',
    studentId: 'S-1002',
    name: 'Jonas Reed',
    email: 'jonas.reed@estano.edu',
    major: 'Data Science',
    year: '3',
    gpa: '3.8',
    notes: 'Research assistant',
    status: 'Active',
    advisor: 'Dr. Patel',
  },
  {
    id: 'S-1003',
    studentId: 'S-1003',
    name: 'Mira Santos',
    email: 'mira.santos@estano.edu',
    major: 'Business Analytics',
    year: '1',
    gpa: '3.4',
    notes: 'Needs evening lab',
    status: 'Probation',
    advisor: 'Ms. Lewis',
  },
]

const statusColors = {
  Active: 'success',
  Probation: 'warning',
  Graduated: 'default',
  Withdrawn: 'error',
}

function App() {
  const [students, setStudents] = useState(seedStudents)
  const [formData, setFormData] = useState(emptyForm)
  const [search, setSearch] = useState('')
  const [yearFilter, setYearFilter] = useState('all')
  const [sortBy, setSortBy] = useState('name')
  const [sortDir, setSortDir] = useState('asc')
  const [editing, setEditing] = useState(null)
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' })

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: 'light',
          primary: { main: '#0e7490' },
          secondary: { main: '#f97316' },
          background: { default: '#f3efe6' },
        },
        typography: {
          fontFamily: "'Space Grotesk', 'Segoe UI', sans-serif",
          h1: { fontFamily: "'Source Serif 4', serif", fontWeight: 600 },
          h2: { fontFamily: "'Source Serif 4', serif", fontWeight: 600 },
        },
        shape: { borderRadius: 16 },
        components: {
          MuiCard: { styleOverrides: { root: { boxShadow: '0 24px 60px rgba(15, 23, 42, 0.12)' } } },
          MuiButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600 } } },
        },
      }),
    [],
  )

  const stats = useMemo(() => {
    if (!students.length) {
      return { total: 0, avgGpa: '0.00', active: 0 }
    }
    const gpaTotal = students.reduce((sum, student) => {
      const parsed = Number.parseFloat(student.gpa)
      return sum + (Number.isNaN(parsed) ? 0 : parsed)
    }, 0)
    const avgGpa = (gpaTotal / students.length).toFixed(2)
    const active = students.filter((student) => student.status === 'Active').length
    return { total: students.length, avgGpa, active }
  }, [students])

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleClear = () => {
    setFormData(emptyForm)
  }

  const handleSubmit = (event) => {
    event?.preventDefault()
    if (!formData.name.trim()) {
      return
    }

    if (editing) {
      setStudents((prev) => prev.map((student) => (student.id === editing ? { ...formData, id: editing } : student)))
      setEditing(null)
      setFormData(emptyForm)
      setToast({ open: true, message: 'Student updated successfully.', severity: 'success' })
      return
    }

    const nextId = `S-${String(students.length + 1001).padStart(4, '0')}`
    const student = {
      ...formData,
      id: formData.studentId.trim() || nextId,
      studentId: formData.studentId.trim() || nextId,
    }

    setStudents((prev) => [student, ...prev])
    setFormData(emptyForm)
    setToast({ open: true, message: 'Student saved successfully.', severity: 'success' })
  }

  const handleEdit = (student) => {
    setEditing(student.id)
    setFormData(student)
  }

  const handleDelete = (studentId) => {
    setStudents((prev) => prev.filter((student) => student.id !== studentId))
    setToast({ open: true, message: 'Student removed.', severity: 'info' })
  }

  const handleDialogClose = () => {
    setEditing(null)
    setFormData(emptyForm)
  }

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase()
    return students
      .filter((student) => (yearFilter === 'all' ? true : student.year === yearFilter))
      .filter((student) =>
        term
          ? [student.name, student.email, student.major, student.studentId]
              .join(' ')
              .toLowerCase()
              .includes(term)
          : true,
      )
      .sort((a, b) => {
        const left = a[sortBy] ?? ''
        const right = b[sortBy] ?? ''
        const order = left.toString().localeCompare(right.toString(), undefined, { numeric: true })
        return sortDir === 'asc' ? order : -order
      })
  }, [search, students, yearFilter, sortBy, sortDir])

  const downloadJson = () => {
    const payload = JSON.stringify(filteredStudents, null, 2)
    const blob = new Blob([payload], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'students.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <AppBar position="static" color="transparent" elevation={0}>
          <Toolbar sx={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
            <Stack spacing={0.5}>
              <Typography variant="overline" color="text.secondary">
                Estano College
              </Typography>
              <Typography variant="h4" component="h1">
                Student Data System
              </Typography>
            </Stack>
            <Stack direction="row" spacing={1.5}>
              <Button component={NavLink} to="/" end>
                Dashboard
              </Button>
              <Button component={NavLink} to="/students">
                Students
              </Button>
              <Button component={NavLink} to="/about">
                About
              </Button>
            </Stack>
          </Toolbar>
        </AppBar>

        <Container sx={{ py: 4, flex: 1 }}>
          <Routes>
            <Route
              path="/"
              element={
                <DashboardPage
                  formData={formData}
                  onChange={handleChange}
                  onSubmit={handleSubmit}
                  onClear={handleClear}
                  stats={stats}
                  students={students}
                />
              }
            />
            <Route
              path="/students"
              element={
                <StudentsPage
                  students={filteredStudents}
                  search={search}
                  onSearch={setSearch}
                  yearFilter={yearFilter}
                  onYearFilter={setYearFilter}
                  sortBy={sortBy}
                  onSortBy={setSortBy}
                  sortDir={sortDir}
                  onSortDir={setSortDir}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onDownload={downloadJson}
                />
              }
            />
            <Route path="/about" element={<AboutPage />} />
          </Routes>
        </Container>
      </Box>

      <Dialog open={Boolean(editing)} onClose={handleDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle>Edit student</DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <StudentForm formData={formData} onChange={handleChange} />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={handleDialogClose}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>
            Save changes
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={3200}
        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={toast.severity} variant="filled" sx={{ width: '100%' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  )
}

function DashboardPage({ formData, onChange, onSubmit, onClear, stats, students }) {
  return (
    <Grid container spacing={3}>
      <Grid item xs={12} md={7}>
        <Card>
          <CardContent>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={2}>
              <Box>
                <Typography variant="h5">New student intake</Typography>
                <Typography color="text.secondary">
                  Capture details and verify them in the live preview.
                </Typography>
              </Box>
              <Stack direction="row" spacing={1.5}>
                <StatCard label="Total students" value={stats.total} />
                <StatCard label="Active" value={stats.active} />
                <StatCard label="Average GPA" value={stats.avgGpa} />
              </Stack>
            </Stack>

            <Box component="form" onSubmit={onSubmit} sx={{ mt: 3 }}>
              <StudentForm formData={formData} onChange={onChange} />
              <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                <Button type="submit" variant="contained">
                  Save student
                </Button>
                <Button variant="outlined" onClick={onClear}>
                  Clear form
                </Button>
              </Stack>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={5}>
        <Stack spacing={3}>
          <Card>
            <CardContent>
              <Typography variant="h5">Live preview</Typography>
              <Typography color="text.secondary">Updates as you type.</Typography>
              <PreviewCard formData={formData} />
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <Typography variant="h6">Recent intakes</Typography>
              <Stack spacing={1.5} sx={{ mt: 2 }}>
                {students.slice(0, 3).map((student) => (
                  <Stack key={student.id} direction="row" alignItems="center" spacing={1.5}>
                    <Avatar sx={{ bgcolor: 'primary.main' }}>
                      {student.name
                        .split(' ')
                        .map((word) => word[0])
                        .join('')}
                    </Avatar>
                    <Box>
                      <Typography fontWeight={600}>{student.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {student.major || 'Undeclared'} · Year {student.year}
                      </Typography>
                    </Box>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Grid>
    </Grid>
  )
}

function StudentForm({ formData, onChange }) {
  return (
    <Grid container spacing={2}>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Student ID"
          name="studentId"
          value={formData.studentId}
          onChange={onChange}
          placeholder="S-1042"
          fullWidth
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Full name"
          name="name"
          value={formData.name}
          onChange={onChange}
          required
          fullWidth
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Email"
          name="email"
          value={formData.email}
          onChange={onChange}
          type="email"
          fullWidth
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Major"
          name="major"
          value={formData.major}
          onChange={onChange}
          fullWidth
        />
      </Grid>
      <Grid item xs={12} sm={4}>
        <FormControl fullWidth>
          <InputLabel id="year-label">Year</InputLabel>
          <Select labelId="year-label" label="Year" name="year" value={formData.year} onChange={onChange}>
            <MenuItem value="1">Year 1</MenuItem>
            <MenuItem value="2">Year 2</MenuItem>
            <MenuItem value="3">Year 3</MenuItem>
            <MenuItem value="4">Year 4</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} sm={4}>
        <TextField
          label="GPA"
          name="gpa"
          value={formData.gpa}
          onChange={onChange}
          placeholder="3.5"
          fullWidth
        />
      </Grid>
      <Grid item xs={12} sm={4}>
        <FormControl fullWidth>
          <InputLabel id="status-label">Status</InputLabel>
          <Select labelId="status-label" label="Status" name="status" value={formData.status} onChange={onChange}>
            <MenuItem value="Active">Active</MenuItem>
            <MenuItem value="Probation">Probation</MenuItem>
            <MenuItem value="Graduated">Graduated</MenuItem>
            <MenuItem value="Withdrawn">Withdrawn</MenuItem>
          </Select>
        </FormControl>
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Advisor"
          name="advisor"
          value={formData.advisor}
          onChange={onChange}
          fullWidth
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          label="Notes"
          name="notes"
          value={formData.notes}
          onChange={onChange}
          fullWidth
          multiline
          minRows={3}
        />
      </Grid>
    </Grid>
  )
}

function PreviewCard({ formData }) {
  return (
    <Card variant="outlined" sx={{ mt: 2, bgcolor: 'background.paper' }}>
      <CardContent>
        <Stack spacing={1}>
          <Typography variant="overline" color="text.secondary">
            Student preview
          </Typography>
          <Typography variant="h6">{formData.name || 'Name appears here'}</Typography>
          <Typography color="text.secondary">
            {formData.studentId || 'ID auto-generates'}
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap">
            <Chip label={formData.status} color={statusColors[formData.status]} />
            <Chip label={`Year ${formData.year}`} variant="outlined" />
            <Chip label={formData.major || 'Undeclared'} variant="outlined" />
          </Stack>
          <Typography variant="body2">Email: {formData.email || 'Not set'}</Typography>
          <Typography variant="body2">Advisor: {formData.advisor || 'Not set'}</Typography>
          <Typography variant="body2">GPA: {formData.gpa || 'Not set'}</Typography>
          <Typography variant="body2" color="text.secondary">
            {formData.notes || 'Add notes to highlight student context.'}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  )
}

function StudentsPage({
  students,
  search,
  onSearch,
  yearFilter,
  onYearFilter,
  sortBy,
  onSortBy,
  sortDir,
  onSortDir,
  onEdit,
  onDelete,
  onDownload,
}) {
  return (
    <Card>
      <CardContent>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between">
          <Box>
            <Typography variant="h5">Student directory</Typography>
            <Typography color="text.secondary">Filter, sort, and export records.</Typography>
          </Box>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
            <TextField
              value={search}
              onChange={(event) => onSearch(event.target.value)}
              placeholder="Search name, major, or ID"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchOutlinedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <FormControl sx={{ minWidth: 120 }}>
              <InputLabel id="filter-year-label">Year</InputLabel>
              <Select
                labelId="filter-year-label"
                label="Year"
                value={yearFilter}
                onChange={(event) => onYearFilter(event.target.value)}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="1">Year 1</MenuItem>
                <MenuItem value="2">Year 2</MenuItem>
                <MenuItem value="3">Year 3</MenuItem>
                <MenuItem value="4">Year 4</MenuItem>
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 160 }}>
              <InputLabel id="sort-by-label">Sort by</InputLabel>
              <Select
                labelId="sort-by-label"
                label="Sort by"
                value={sortBy}
                onChange={(event) => onSortBy(event.target.value)}
              >
                <MenuItem value="name">Name</MenuItem>
                <MenuItem value="major">Major</MenuItem>
                <MenuItem value="year">Year</MenuItem>
                <MenuItem value="gpa">GPA</MenuItem>
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 120 }}>
              <InputLabel id="sort-dir-label">Order</InputLabel>
              <Select
                labelId="sort-dir-label"
                label="Order"
                value={sortDir}
                onChange={(event) => onSortDir(event.target.value)}
              >
                <MenuItem value="asc">Ascending</MenuItem>
                <MenuItem value="desc">Descending</MenuItem>
              </Select>
            </FormControl>
            <Button variant="outlined" startIcon={<FileDownloadOutlinedIcon />} onClick={onDownload}>
              Export
            </Button>
          </Stack>
        </Stack>

        <Stack spacing={1.5} sx={{ mt: 3 }}>
          {students.length === 0 ? (
            <Card variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
              <Typography color="text.secondary">No students match this filter.</Typography>
            </Card>
          ) : (
            students.map((student) => (
              <Card key={student.id} variant="outlined" sx={{ p: 2 }}>
                <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems="center">
                  <Avatar sx={{ bgcolor: 'primary.main' }}>{student.name[0]}</Avatar>
                  <Box sx={{ flex: 1 }}>
                    <Typography fontWeight={600}>{student.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {student.studentId} · {student.email || 'No email'}
                    </Typography>
                    <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ mt: 1 }}>
                      <Chip label={student.major || 'Undeclared'} variant="outlined" />
                      <Chip label={`Year ${student.year}`} variant="outlined" />
                      <Chip label={`GPA ${student.gpa || 'N/A'}`} variant="outlined" />
                      <Chip label={student.status} color={statusColors[student.status]} />
                    </Stack>
                  </Box>
                  <Stack direction="row" spacing={1}>
                    <IconButton onClick={() => onEdit(student)} color="primary">
                      <EditOutlinedIcon />
                    </IconButton>
                    <IconButton onClick={() => onDelete(student.id)} color="error">
                      <DeleteOutlineIcon />
                    </IconButton>
                  </Stack>
                </Stack>
              </Card>
            ))
          )}
        </Stack>
      </CardContent>
    </Card>
  )
}

function AboutPage() {
  return (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          About this system
        </Typography>
        <Typography color="text.secondary" sx={{ maxWidth: 640 }}>
          This MUI-powered student data system helps advisors capture intake data, preview
          records live, and manage the student directory with filters, sorting, and exports.
        </Typography>
      </CardContent>
    </Card>
  )
}

function StatCard({ label, value }) {
  return (
    <Card variant="outlined" sx={{ px: 2, py: 1, minWidth: 120, bgcolor: 'rgba(14, 116, 144, 0.08)' }}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography fontWeight={700}>{value}</Typography>
    </Card>
  )
}

export default App
