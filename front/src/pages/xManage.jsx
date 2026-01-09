import { useContext, useEffect, useState, useRef, use } from 'react'
import { Link } from 'react-router-dom'
import LabelsContext from '../context/context'
import {
    fetchExports,
    getUsersByActivity,
    getFilters,
    getUser,
    loadLabel,
    formatRm,
    runPy,
    openFile,
    userCount,
} from '../context/electActions'
// import { formatRm } from '../context/labelActions'
import { parseLoc, sortData } from '../context/functions'
import Icon from '../assets/icons'

export default function Manage() {
    let { dispatch, users, saveChecked, activeFilters, emptyFilters, sort } = useContext(LabelsContext)
    let [checked, setChecked] = useState([])
    let [isFiltered, setIsFiltered] = useState(false)
    let [filters, setFilters] = useState([])
    let [exportStatus, setExportStatus] = useState([])
    let [filterRunning, setFilterRunning] = useState(false)
    let [firstSort, setFirstSort] = useState(false)
    let [firstPass, setFirstPass] = useState(true)

    let exportBox = useRef(null)

    useEffect(() => {
        dispatch({ activePage: 'manage' })
        if (users && users.length > 0) setFirstPass(false)
        getStarted()
    }, [])

    useEffect(() => {
        if (exportBox.current) {
            exportBox.current.scrollTo(0, exportBox.current.scrollHeight)
        }
    }, [exportStatus])

    async function getStarted() {
        setFilters(await getFilters())
        setChecked(saveChecked)
        if (!users || users.length === 0) {
            let getUsers = await getUsersByActivity(1)
            runFilter(getUsers)
        }
    }

    async function handleChecked(e) {
        e.preventDefault()
        let box = e.target
        let getChecks = []
        if (checked.includes(box.value)) {
            getChecks = checked.filter((id) => id != box.value)
        } else {
            getChecks = [...checked, box.value]
        }
        dispatch({ saveChecked: getChecks })
        setChecked(getChecks)
    }

    async function runFilter(passUsers = null) {
        let count = await userCount(activeFilters.active.id)
        let fetchUsers = passUsers || users
        if (fetchUsers.length !== count) {
            fetchUsers = await getUsersByActivity(activeFilters.active.id)
        }
        let currUsers = []
        Object.entries(activeFilters).forEach((f) => {
            if (f[0] === 'clear' || f[0] === 'active') return
            let filterUsers = []
            fetchUsers.forEach((u) => {
                if (f[1].id === '') filterUsers.push(u.id)
                else if (f[0] === 'img') {
                    let isFiltered = false
                    if (f[1].id === 0 && !u.img) isFiltered = true
                    if (f[1].id === 0 && u.img === '') isFiltered = true
                    if (f[1].id === 1 && u.img) {
                        if (u.img !== '') isFiltered = true
                    }
                    if (isFiltered) filterUsers.push(u.id)
                } else {
                    if (u[f[0]]?.id === f[1].id) filterUsers.push(u.id)
                }
            })
            currUsers.push(filterUsers)
        })

        let filteredIDs = []
        currUsers.forEach((a, i) => {
            if (i === 0) {
                filteredIDs = a
            } else {
                filteredIDs = filteredIDs.filter((c) => {
                    return a.indexOf(c) !== -1
                })
            }
        })
        let finalFilter = []
        fetchUsers.forEach((u) => {
            if (filteredIDs.includes(u.id)) finalFilter.push(u)
        })
        dispatch({ users: finalFilter })
        setFilterRunning(false)
        setIsFiltered(true)
        dispatch({ status: '' })
    }

    useEffect(() => {
        if (firstPass) return
        dispatch({ status: 'Filtering users...' })
        setFilterRunning(true)

        let allClear = true
        Object.entries(activeFilters).forEach((e) => {
            if (e[0] !== 'clear' && e[1].id !== '') allClear = false
        })
        if (allClear) {
            runClear()
        } else {
            runFilter()
        }
    }, [activeFilters])

    function handleFilter(e) {
        let field = e.target.dataset.field
        if (field === 'active') {
            dispatch({
                activeFilters: {
                    ...activeFilters,
                    [field]: { val: '', id: e.target.checked ? 0 : 1 },
                },
            })
            return
        }
        let id = e.target.dataset.id
        let val = e.target.dataset.value
        id = id === '' ? '' : parseInt(id)
        let active = {
            ...activeFilters,
            [field]: { val: val, id: id },
            clear: false,
        }
        dispatch({ activeFilters: active })
    }

    async function clearFilter(e) {
        e.preventDefault()
        let filter = e.target.dataset.filter
        if (!filter) filter = e.target.parentNode.dataset.filter
        let active = {
            ...activeFilters,
            [filter]: emptyFilters[filter],
        }
        dispatch({ activeFilters: active })
    }

    async function runClear() {
        dispatch({
            sort: {
                col: 'fName',
                dir: 'asc',
            },
        })
        setIsFiltered(false)
        setFilterRunning(false)
        dispatch({ status: '' })
    }

    async function clearAll(e) {
        e.preventDefault()
        dispatch({
            users: await getUsersByActivity(1),
            activeFilters: emptyFilters,
        })
    }

    useEffect(() => {
        if (firstSort) setFirstPass(false)
    }, [users])

    useEffect(() => {
        let newSort = []
        switch (sort.col) {
            case 'fName':
                newSort = users.sort((a, b) => {
                    return sortData(a.fName.toLowerCase(), b.fName.toLowerCase())
                })
                break
            case 'lName':
                newSort = users.sort((a, b) => {
                    let aName = a.lName ? a.lName : 'z'
                    let bName = b.lName ? b.lName : 'z'
                    return sortData(aName.toLowerCase(), bName.toLowerCase())
                })
                break
            case 'title':
                newSort = users.sort((a, b) => {
                    return sortData(a.title.toLowerCase(), b.title.toLowerCase())
                })
                break
            case 'dept':
                newSort = users.sort((a, b) => {
                    return sortData(a.abbr.toLowerCase(), b.abbr.toLowerCase())
                })
                break
            case 'loc':
                newSort = users.sort((a, b) => {
                    let aLoc = a.loc ? a.loc : 'z'
                    let bLoc = b.loc ? b.loc : 'z'
                    return sortData(aLoc.toLowerCase(), bLoc.toLowerCase())
                })
                break
            case 'type':
                newSort = users.sort((a, b) => {
                    let aType = a.rmType ? a.rmType : 'z'
                    let bType = b.rmType ? b.rmType : 'z'
                    return sortData(aType?.toLowerCase(), bType?.toLowerCase())
                })
                break
            case 'img':
                newSort = users.sort((a, b) => {
                    let aImg = a.img ? a.img : 'z'
                    let bImg = b.img ? b.img : 'z'
                    return sortData(aImg?.toLowerCase(), bImg?.toLowerCase())
                })
                break
            default:
                newSort = users
                break
        }

        if (sort.dir === 'desc') newSort = newSort.reverse()
        dispatch({ users: newSort })
        setFirstSort(true)
    }, [sort, users])

    async function sortUsers(col, e) {
        e.preventDefault()
        if (users.length === 0) return
        let newDir = col === sort.col ? (sort.dir === 'asc' ? 'desc' : 'asc') : 'asc'
        dispatch({
            sort: {
                col: col,
                dir: newDir,
            },
        })
    }

    function clearBtn(filter, val) {
        return (
            <div key={`clear-${filter}`} className='filterActive' onClick={clearFilter} data-filter={filter}>
                <div>{val}</div>
                <div className='ex'>x</div>
            </div>
        )
    }

    function checkAll() {
        let getChecked = []
        if (checked.length !== users.length) {
            users.forEach((a) => {
                getChecked.push(a.id)
            })
        }
        setChecked(getChecked)
        dispatch({ saveChecked: getChecked })
    }

    async function exportChecked(e) {
        // TODO put in settings
        let exportDir = await fetchExports()
        let batchDir = `${exportDir}/Batch`
        let batchTemp = `${batchDir}/Temp`
        e.preventDefault()
        let hasLabel = []
        for (let c in checked) {
            let id = checked[c]
            let user = await getUser(id)
            if (!user.rmType) {
                setExportStatus((prev) => [
                    ...prev,
                    <p key={`check-${id}`}>
                        {user.fName} {user.lName} label not found. Label will not be exported.
                    </p>,
                ])
            } else {
                hasLabel.push(user)
            }
        }
        let files = []
        for (let i in hasLabel) {
            setExportStatus((prev) => [
                ...prev,
                <p key={`make-${hasLabel[i].id}`}>
                    Generating label for {hasLabel[i].fName} {hasLabel[i].lName}
                </p>,
            ])
            let rmFormat = formatRm(hasLabel[i])
            hasLabel[i].rmDisplay = rmFormat?.num ? rmFormat.num : ''
            hasLabel[i].rmTitle = rmFormat?.title ? rmFormat.title : ''
            let fileLoc = `${batchTemp}/${hasLabel[i].id}.png`
            files.push(fileLoc)
            await loadLabel(hasLabel[i], fileLoc, 'temp')
        }
        setExportStatus((prev) => [...prev, <p key='batchSave'>Saving batch file</p>])
        let fullExport = await runPy(['labels', 'batch', files.join(','), batchDir])
        if (fullExport.status === 0) {
            setExportStatus((prev) => [...prev, <p key='openFile'>Opening file....</p>])
            openFile(fullExport.file)
            setTimeout(() => {
                setExportStatus((prev) => [
                    ...prev,
                    <button
                        key='closeExport'
                        className='btn btn-primary closeBottom'
                        onClick={() => {
                            setExportStatus([])
                            setChecked([])
                        }}
                    >
                        Close
                    </button>,
                ])
            }, 500)
        } else {
            setExportStatus((prev) => [
                ...prev,
                <p key='error'>
                    Could not save export:
                    <pre>{fullExport.trace}</pre>
                </p>,
            ])
        }
    }

    function topBar() {
        return (
            <div className='topBar'>
                <div className='filters'>
                    <button
                        className='btn btn-primary exportAll'
                        disabled={checked.length === 0}
                        onClick={exportChecked}
                    >
                        <Icon svg='export' size='5' />
                        {checked.length > 0 && <span className='bubble badge badge-secondary'>{checked.length}</span>}
                    </button>
                    {filters?.map((f) => {
                        return (
                            <div className={`filterBox ${f.field}Box`} key={`${f.field}Box`}>
                                <label className='label'>{f.label}</label>
                                {activeFilters[f.field].id === '' ? (
                                    <details className='dropdown' id='type'>
                                        <summary className='input' id={f.label}>
                                            <span className='choice'></span>
                                            <Icon svg='chevDown' />
                                        </summary>
                                        <ul className='menu dropdown-content'>
                                            {f.data.map((t) => {
                                                return (
                                                    <li
                                                        key={t.id}
                                                        data-field={f.field}
                                                        data-id={t.id}
                                                        data-value={t.name}
                                                        onClick={handleFilter}
                                                    >
                                                        {t.name}
                                                    </li>
                                                )
                                            })}
                                        </ul>
                                    </details>
                                ) : (
                                    clearBtn(f.field, activeFilters[f.field].val)
                                )}
                            </div>
                        )
                    })}
                    <div className={`filterBox activeBox`} key={`activeBox`}>
                        <label className='label'>{activeFilters.active.id === 1 ? 'Active' : 'Inactive'}</label>
                        <input
                            type='checkbox'
                            className='toggle toggle-neutral'
                            data-field='active'
                            defaultChecked={activeFilters.active.id === 0}
                            onClick={handleFilter}
                        />
                    </div>
                    <div className='grow'></div>
                    {!activeFilters.clear && (
                        <button className='btn' onClick={clearAll}>
                            Clear
                        </button>
                    )}
                </div>
            </div>
        )
    }

    function exporting() {
        return (
            <div className='exporting'>
                <div className='exportStatus' ref={exportBox}>
                    <div className='exportInitial' key='start'>
                        Exporting {checked.length > 1 ? `${checked.length} labels` : '1 label'}{' '}
                    </div>
                    <div className='updates'>{exportStatus}</div>
                </div>
                <div
                    className='btn close'
                    onClick={() => {
                        setExportStatus([])
                    }}
                >
                    ✕
                </div>
            </div>
        )
    }

    function makeTable() {
        if (firstPass) {
            return (
                <tr>
                    <td></td>
                    <td>
                        <div className='skeleton'></div>
                    </td>
                    <td>
                        <div className='skeleton'></div>
                    </td>
                    <td>
                        <div className='skeleton'></div>
                    </td>
                    <td>
                        <div className='skeleton'></div>
                    </td>
                    <td>
                        <div className='skeleton'></div>
                    </td>
                    <td>
                        <div className='skeleton'></div>
                    </td>
                    <td>
                        <div className='skeleton'></div>
                    </td>
                </tr>
            )
        } else if (users.length > 0) {
            return users.map((item, i) => {
                return (
                    <tr key={i} className={item.abbr}>
                        <td>
                            <label className='checkWrap'>
                                <input
                                    type='checkbox'
                                    onClick={handleChecked}
                                    value={item.id}
                                    checked={checked.includes(item.id)}
                                />
                                <span className='check'></span>
                            </label>
                        </td>
                        <td className='fName'>
                            <Link to={`/edit/${item.id}`}>{item.fName}</Link>
                        </td>
                        <td className='lName'>
                            <Link to={`/edit/${item.id}`}>{item.lName}</Link>
                        </td>
                        <td className='title'>
                            <Link to={`/edit/${item.id}`}>{item.title}</Link>
                        </td>
                        <td className='dept'>
                            <Link to={`/edit/${item.id}`}>{item.dept.abbr}</Link>
                        </td>
                        <td className='loc'>
                            <Link to={`/edit/${item.id}`}>{parseLoc(item.loc)}</Link>
                        </td>
                        <td className='rmType'>
                            <Link to={`/edit/${item.id}`}>{item.rmType?.name}</Link>
                        </td>
                        <td className='img'>
                            <Link to={`/edit/${item.id}`}>
                                {item.img && item.img !== '' && (
                                    <div className='imgWrap'>
                                        <img src={item.img} />
                                    </div>
                                )}
                            </Link>
                        </td>
                    </tr>
                )
            })
        } else {
            return <tr></tr>
        }
    }

    return (
        <>
            {exportStatus.length !== 0 && exporting()}
            <main className='pageWrap withTable'>
                {topBar()}
                <div className='content'>
                    <table className='table'>
                        <thead className='subhead'>
                            <tr>
                                <th className='checkCol'>
                                    <div className='btn checkAll' onClick={checkAll}>
                                        <Icon svg='check' />
                                    </div>
                                </th>
                                <th>
                                    <span
                                        className='sortClick'
                                        onClick={(e) => {
                                            sortUsers('fName', e)
                                        }}
                                    >
                                        <span>First</span>
                                        <Icon
                                            svg='carDown'
                                            classes={`caret ${sort.col === 'fName' ? sort.dir : 'noSort'}`}
                                        />
                                    </span>
                                </th>
                                <th>
                                    <span
                                        className='sortClick'
                                        onClick={(e) => {
                                            sortUsers('lName', e)
                                        }}
                                    >
                                        <span>Last</span>
                                        <Icon
                                            svg='carDown'
                                            classes={`caret ${sort.col === 'lName' ? sort.dir : 'noSort'}`}
                                        />
                                    </span>
                                </th>
                                <th>
                                    <span
                                        className='sortClick'
                                        onClick={(e) => {
                                            sortUsers('title', e)
                                        }}
                                    >
                                        <span>Title</span>
                                        <Icon
                                            svg='carDown'
                                            classes={`caret ${sort.col === 'title' ? sort.dir : 'noSort'}`}
                                        />
                                    </span>
                                </th>
                                <th>
                                    <span
                                        className='sortClick'
                                        onClick={(e) => {
                                            sortUsers('dept', e)
                                        }}
                                    >
                                        <span>Dept</span>
                                        <Icon
                                            svg='carDown'
                                            classes={`caret ${sort.col === 'dept' ? sort.dir : 'noSort'}`}
                                        />
                                    </span>
                                </th>
                                <th>
                                    <span
                                        className='sortClick'
                                        onClick={(e) => {
                                            sortUsers('loc', e)
                                        }}
                                    >
                                        <span>Location</span>
                                        <Icon
                                            svg='carDown'
                                            classes={`caret ${sort.col === 'loc' ? sort.dir : 'noSort'}`}
                                        />
                                    </span>
                                </th>
                                <th>
                                    <span
                                        className='sortClick'
                                        onClick={(e) => {
                                            sortUsers('type', e)
                                        }}
                                    >
                                        <span>Type</span>
                                        <Icon
                                            svg='carDown'
                                            classes={`caret ${sort.col === 'type' ? sort.dir : 'noSort'}`}
                                        />
                                    </span>
                                </th>
                                <th>
                                    <span
                                        className='sortClick'
                                        onClick={(e) => {
                                            sortUsers('img', e)
                                        }}
                                    >
                                        <span>Image</span>
                                        <Icon
                                            svg='carDown'
                                            classes={`caret ${sort.col === 'img' ? sort.dir : 'noSort'}`}
                                        />
                                    </span>
                                </th>
                            </tr>
                        </thead>
                        <tbody>{makeTable()}</tbody>
                    </table>
                    {filterRunning && (
                        <div className='loader'>
                            <span className='loading loading-spinner loading-xl'></span>
                        </div>
                    )}
                    {isFiltered && users.length === 0 && (
                        <div className='noResults subhead'>
                            <Icon svg='sadTear' size='24' />
                            <span>No Users To Display</span>
                        </div>
                    )}
                </div>
            </main>
        </>
    )
}
