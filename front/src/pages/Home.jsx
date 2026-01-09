import { useContext, useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import LabelsContext from '../context/context'
import { runSort, runFilter } from '../context/userActions'
import Icon from '../assets/icons'
import { exportBatch, forBatchExport } from '../context/labelActions'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSearch, faXmark } from '@fortawesome/free-solid-svg-icons'

export default function Home() {
    let {
        dispatch,
        users,
        saveChecked,
        activeFilters,
        resetFilters,
        sort,
        prefs,
        depts,
        rmTypes,
        activeUsers,
        inactiveUsers,
        locHeads,
        searchText,
    } = useContext(LabelsContext)
    let [checked, setChecked] = useState([])
    let [isFiltered, setIsFiltered] = useState(false)
    let [filters, setFilters] = useState([])
    let [exportStatus, setExportStatus] = useState([])
    let [filterRunning, setFilterRunning] = useState(false)
    let [firstSort, setFirstSort] = useState(false)
    let [firstPass, setFirstPass] = useState(true)

    let exportBox = useRef(null)
    let searchBar = useRef(null)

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

    useEffect(() => {
        if (firstPass) return
        dispatch({ status: 'Filtering users...' })
        setFilterRunning(true)
        filterUsers()
    }, [activeFilters])

    useEffect(() => {
        if (firstSort) setFirstPass(false)
    }, [users])

    useEffect(() => {
        let newSort = runSort(users, sort.col)
        if (sort.dir === 'desc') newSort = newSort.reverse()
        dispatch({ users: newSort })
        setFirstSort(true)
    }, [sort, users])

    useEffect(() => {
        makeFilters()
    }, [rmTypes, depts])

    useEffect(() => {
        if (activeUsers.length == 0) return
        if (!users || users.length === 0) {
            filterUsers(Object.values(activeUsers))
        }
    }, [activeUsers])

    async function getStarted() {
        // document.querySelector('#root').addEventListener('click', (e) => {
        //     if (!e.target.classlist.includes('searchBar')) setIsSearch(false)
        // })
        makeFilters()
        setChecked(saveChecked)
    }

    function makeFilters() {
        if (rmTypes.length == 0 || depts.length == 0) return
        setFilters([
            {
                label: 'Type',
                field: 'rmType',
                data: Object.values(rmTypes),
            },
            {
                label: 'Dept',
                field: 'dept',
                data: Object.values(depts),
            },
            {
                label: 'Img',
                field: 'img',
                data: [
                    { id: 0, name: 'No' },
                    { id: 1, name: 'Yes' },
                ],
            },
            {
                label: 'Active',
                field: 'active',
                data: [
                    { id: 0, name: 'No' },
                    { id: 1, name: 'Yes' },
                ],
            },
        ])
    }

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

    function filterUsers(passUsers = null) {
        let fUsers = passUsers
            ? passUsers
            : activeFilters.active.id === 0
            ? inactiveUsers
            : activeFilters.active.id === 1
            ? activeUsers
            : { ...activeUsers, ...inactiveUsers }
        if (fUsers.length == 0) return
        let filtered = runFilter(activeFilters, fUsers)
        dispatch({ users: filtered })
        setFilterRunning(false)
        setIsFiltered(true)
        dispatch({ status: '' })
    }

    function handleFilter(e) {
        let field = e.target.dataset.field
        let id = e.target.dataset.id
        let val = e.target.dataset.value
        id = id == '' ? '' : parseInt(id)
        let active = {
            ...activeFilters,
            [field]: { val: val, id: id },
        }
        dispatch({ activeFilters: active })
    }

    function enterSearch(e) {
        if (e.key == 'Enter') {
            if (searchBar.current.value != '') handleSearch(e)
            else clearSearch(e)
        }
    }

    function clearSearch(e) {
        e.preventDefault()
        filterUsers()
        searchBar.current.value = ''
        dispatch({ searchText: '' })
    }

    function handleSearch(e) {
        e.preventDefault()
        let text = searchBar.current.value.toLowerCase()
        dispatch({ searchText: searchBar.current.value })
        setFilterRunning(true)

        let fUsers =
            activeFilters.active.id === 0
                ? inactiveUsers
                : activeFilters.active.id === 1
                ? activeUsers
                : { ...activeUsers, ...inactiveUsers }
        if (fUsers.length == 0) dispatch({ users: fUsers })
        else {
            let searched = []
            let filtered = runFilter(activeFilters, fUsers)
            filtered.forEach((u) => {
                let include = false
                if (u.fName?.toLowerCase()?.includes(text)) include = true
                if (u.lName?.toLowerCase()?.includes(text)) include = true
                if (u.title?.toLowerCase()?.includes(text)) include = true
                if (u.loc?.toLowerCase()?.includes(text)) include = true
                if (include) searched.push(u)
            })
            dispatch({ users: searched })
        }
        setFilterRunning(false)
        setIsFiltered(true)
    }

    function parseLoc(user) {
        if (!user.loc) return ''
        else if (user.loc.includes('ES')) return `ES ${user.locDisplay}`
        else if (user.locHead) return `${user.locHead.name} ${user.locDisplay}`
        else return user.locDisplay
    }

    async function clearFilter(e) {
        e.preventDefault()
        let filter = e.target.dataset.filter
        if (!filter) filter = e.target.parentNode.dataset.filter
        dispatch({ activeFilters: { ...activeFilters, [filter]: { val: '', id: '' } } })
    }

    async function handleChecked(e) {
        let id = e.target.value
        let getChecks = []
        if (checked.includes(id)) {
            getChecks = checked.filter((uid) => uid != id)
        } else {
            getChecks = [...checked, id]
        }
        dispatch({ saveChecked: getChecks })
        setChecked(getChecks)
    }

    async function clearAll(e) {
        e.preventDefault()
        dispatch({
            users: activeFilters.active.id == 1 ? Object.values(activeUsers) : Object.values(inactiveUsers),
            activeFilters: resetFilters,
        })
    }

    async function exportChecked(e) {
        e.preventDefault()
        let exportDir = prefs.exportDir + '\\Batch'
        let batchTemp = `${prefs.backTemp}\\batchProc-${Date.now()}`
        let makeLabels = []
        checked.forEach((id) => {
            let user = activeUsers[id]
            if (!user.rmType) {
                setExportStatus((prev) => [
                    ...prev,
                    <p key={`check-${id}`}>
                        {user.fName} {user.lName} Does not have a label assigned.
                    </p>,
                ])
            } else {
                makeLabels.push(user)
            }
        })
        for (let i in makeLabels) {
            setExportStatus((prev) => [
                ...prev,
                <p key={`make-${makeLabels[i].id}`}>
                    Generating label for {makeLabels[i].fName} {makeLabels[i].lName}
                </p>,
            ])
            await forBatchExport(makeLabels[i], batchTemp)
        }
        let final = await exportBatch(batchTemp, exportDir)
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

    function TableHeader() {
        return (
            <thead className='subhead'>
                <tr>
                    <th className='checkCol'>
                        <div className='btn checkAll' onClick={checkAll}>
                            <Icon svg='check' />
                        </div>
                    </th>
                    <th>
                        <div className='multiHead flex gap-8'>
                            <span
                                className='sortClick'
                                onClick={(e) => {
                                    sortUsers('fName', e)
                                }}
                            >
                                <span>First</span>
                                <Icon svg='carDown' classes={`caret ${sort.col === 'fName' ? sort.dir : 'noSort'}`} />
                            </span>

                            <span
                                className='sortClick'
                                onClick={(e) => {
                                    sortUsers('lName', e)
                                }}
                            >
                                <span>Last</span>
                                <Icon svg='carDown' classes={`caret ${sort.col === 'lName' ? sort.dir : 'noSort'}`} />
                            </span>
                        </div>
                    </th>
                    <th>
                        <span
                            className='sortClick'
                            onClick={(e) => {
                                sortUsers('title', e)
                            }}
                        >
                            <span>Title</span>
                            <Icon svg='carDown' classes={`caret ${sort.col === 'title' ? sort.dir : 'noSort'}`} />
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
                            <Icon svg='carDown' classes={`caret ${sort.col === 'dept' ? sort.dir : 'noSort'}`} />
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
                            <Icon svg='carDown' classes={`caret ${sort.col === 'loc' ? sort.dir : 'noSort'}`} />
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
                            <Icon svg='carDown' classes={`caret ${sort.col === 'type' ? sort.dir : 'noSort'}`} />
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
                            <Icon svg='carDown' classes={`caret ${sort.col === 'img' ? sort.dir : 'noSort'}`} />
                        </span>
                    </th>
                </tr>
            </thead>
        )
    }

    function TableBody() {
        return (
            <tbody>
                {firstPass ? (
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
                    </tr>
                ) : users.length > 0 ? (
                    users.map((item, i) => {
                        return (
                            <tr key={i} className={item.abbr}>
                                <td>
                                    <label className='checkWrap'>
                                        <input
                                            type='checkbox'
                                            onChange={handleChecked}
                                            value={item.id}
                                            checked={checked.includes(item.id)}
                                        />
                                        <span className='check'></span>
                                    </label>
                                </td>
                                <td className='fName'>
                                    <Link to={`/edit/${item.id}`}>
                                        {item.fName} {item.lName}
                                    </Link>
                                </td>
                                <td className='title'>
                                    <Link to={`/edit/${item.id}`}>{item.title}</Link>
                                </td>
                                <td className='dept'>
                                    <Link to={`/edit/${item.id}`}>{item.dept.abbr}</Link>
                                </td>
                                <td className='loc'>
                                    <Link to={`/edit/${item.id}`}>{parseLoc(item)}</Link>
                                </td>
                                <td className='rmType'>
                                    <Link to={`/edit/${item.id}`}>{item.rmType?.name}</Link>
                                </td>
                                <td className='img'>
                                    <Link to={`/edit/${item.id}`}>
                                        {item.img && item.img !== '' && (
                                            <div className='imgWrap'>
                                                <img src={`${prefs.imgDir}${item.img}`} />
                                            </div>
                                        )}
                                    </Link>
                                </td>
                            </tr>
                        )
                    })
                ) : (
                    <tr></tr>
                )}
            </tbody>
        )
    }

    function Sidebar() {
        return (
            <div className='sidebar'>
                <div className='sideInner'>
                    <button
                        className='btn btn-primary exportAll'
                        disabled={checked.length === 0}
                        onClick={exportChecked}
                    >
                        Export Checked
                        {checked.length > 0 && <span className='bubble badge badge-secondary'>{checked.length}</span>}
                    </button>
                    <div className='searchBox'>
                        <input
                            type='text'
                            defaultValue={searchText}
                            className='searchBar p-1 text-xs'
                            ref={searchBar}
                            onKeyDown={enterSearch}
                        />
                        {searchText != '' && (
                            <button className='btn clrSearch' onClick={clearSearch}>
                                <FontAwesomeIcon icon={faXmark} size='xs' />
                            </button>
                        )}
                        <button className='btn btn-soft runSearch' onClick={handleSearch}>
                            <FontAwesomeIcon icon={faSearch} size='xs' />
                        </button>
                    </div>
                    {filters?.map((f) => {
                        return (
                            <div className='filterBox' key={`${f.field}Box`}>
                                <label className='filterLabel'>{f.label}</label>
                                {activeFilters[f.field].id === '' ? (
                                    <ul className='filterItems'>
                                        {f.data.map((t) => {
                                            if (!t.name.includes('WSU'))
                                                return (
                                                    <li
                                                        key={t.id}
                                                        className='filterItem'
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
                                ) : (
                                    <div
                                        key={`clear-${f.field}`}
                                        className='filterActive'
                                        onClick={clearFilter}
                                        data-filter={f.field}
                                    >
                                        <div>{activeFilters[f.field].val}</div>
                                        <div className='ex'>x</div>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
                <button className='btn resetBtn' onClick={clearAll}>
                    Reset
                </button>
            </div>
        )
    }

    return (
        <>
            {exportStatus.length !== 0 && exporting()}
            <main className='pageWrap withTable withSidebar'>
                <Sidebar />
                <div className='content'>
                    <table className='table table-pin-rows'>
                        <TableHeader />
                        <TableBody />
                    </table>
                    {filterRunning && (
                        <div className='runFilter'>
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
