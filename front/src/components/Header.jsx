import { Link } from 'react-router-dom'
import LabelsContext from '../context/context'
import { useContext, useEffect, useState } from 'react'
import { fetchBack, getAllActive, getPrefs, postBack, postBackJSON } from '../context/actions'
import { cleanTemp } from '../context/fileActions'
import { getAllUsers, getAllAD } from '../context/userActions'

export default function Header() {
    let { activePage, dispatch, editData, addData, prefs, activeUsers, depts, templates } = useContext(LabelsContext)
    let [isADLoad, setIsADLoad] = useState(false)
    let isEdit = window.location.href.includes('edit') || editData?.pending

    useEffect(() => {
        getStarted()
    }, [])

    useEffect(() => {
        dispatch({ status: '' })
    }, [activePage])

    async function getStarted() {
        // cleanTemp()
        let users = await getAllUsers()
        let depts = await getAllActive('dept')
        let rmTypes = await getAllActive('rmtype')
        let locHeads = await getAllActive('locheader')
        let templates = await getAllActive('templates')
        let active = {}
        let inactive = {}
        users.data.forEach((u) => {
            u = {
                ...u,
                dept: depts.data[u.dept] || null,
                rmType: rmTypes.data[u.rmType] || null,
                locHead: locHeads.data[u.locHead] || null,
                template: templates.data[u.template] || null,
            }
            if (u.isActive == 1) active[u.id] = u
            else inactive[u.id] = u
        })

        dispatch({ prefs: await getPrefs() })
        dispatch({
            activeUsers: active,
            inactiveUsers: inactive,
            rmTypes: rmTypes.data,
            depts: depts.data,
            locHeads: locHeads.data,
            templates: templates.data,
            usrTotal: users.length,
        })
    }

    async function runADUpdate() {
        dispatch({ status: 'Syncing from Active Directory' })
        // setIsADLoad(true)
        let lastAD = await getAllAD(activeUsers, depts, templates)
        // setIsADLoad(false)
        // dispatch({ lastAD: lastAD, status: '' })
        // console.log('click')
    }

    async function fixTemplates() {
        let runCmd = []
        Object.values(activeUsers).forEach((u) => {
            if (u.dept.id != 2) return
            let template = u.template.id
            if (u.rmType.id == 8) {
                template = 26

                runCmd.push(`users.php?action=fixAgain&template=27&id=${u.id}`)
            }
            // else if (u.template.id == 20) template = 22
            // if (u.img) {
            //     template = 21
            // }
            // if (template) {
            //     runCmd.push(`users.php?action=fixAgain&template=${template}&id=${u.id}`)
            // }
            // console.log(u.fName, u.template.id, template)
        })
        for (let r in runCmd) {
            console.log(await fetchBack(runCmd[r]))
            console.log(runCmd[r])
        }
    }

    async function fixUsers() {
        let runCmd = []
        Object.values(activeUsers).forEach((u, i) => {
            let rmType = null
            if (u.adID) {
                if (u.loc) rmType = u.locDisplay.includes('#') ? 8 : 6
            } else {
                if (u.fName.includes('Conf')) rmType = 7
                else if (u.fName == 'Boardroom') rmType = 7
                else rmType = 9
            }
            let template = null
            let dept = u.dept.id

            if (rmType == 6) {
                template = dept == 1 ? 18 : dept == 2 ? 24 : dept == 3 ? 20 : dept == 4 ? 22 : null
            } else if (rmType == 7) {
                template = dept == 1 ? 17 : dept == 2 ? 23 : dept == 3 ? 19 : dept == 4 ? 21 : null
            } else if (rmType == 8) {
                template = dept == 1 ? 25 : dept == 2 ? 27 : dept == 4 ? 26 : null
            } else if (rmType == 9) {
                if (rmType.img) {
                    template = dept == 1 ? 17 : dept == 2 ? 23 : dept == 3 ? 19 : dept == 4 ? 21 : null
                } else {
                    template = dept == 1 ? 18 : dept == 2 ? 24 : dept == 3 ? 20 : dept == 4 ? 20 : null
                }
            }
            if (template) {
                runCmd.push(`users.php?action=fix&rmType=${rmType}&template=${template}&id=${u.id}`)
            }
        })
        for (let r in runCmd) {
            console.log(await fetchBack(runCmd[r]))
        }
    }

    async function fixADID() {
        let ids = ['7', '9']
        for (let u in activeUsers) {
            u = activeUsers[u]
            if (ids.includes(u.rmType?.id)) {
                let sendData = [
                    { field: 'adID', value: null },
                    { field: 'id', value: u.id },
                ]
                let res = await postBackJSON('users.php?action=saveUser', sendData)
                console.log(res)
            }
        }
    }

    return (
        <header role='tablist' className='tabs tabs-lift'>
            <Link to='/' role='tab' className={`tab ${activePage === 'manage' ? 'tab-active' : ''}`}>
                <span>Manage</span>
            </Link>

            <Link to='/map' role='tab' className={`tab ${activePage === 'map' ? 'tab-active' : ''}`}>
                <span>Map</span>
            </Link>

            <Link to='/add' role='tab' className={`tab indicator ${activePage === 'add' ? 'tab-active' : ''}`}>
                <span>Add</span>
                {addData?.pending && <span className='indicator-item status status-secondary'></span>}
            </Link>

            <Link to='/about' role='tab' className={`tab ${activePage === 'about' ? 'tab-active' : ''}`}>
                <span>About</span>
            </Link>

            {isEdit && (
                <Link
                    to={`/edit/${editData?.id}`}
                    role='tab'
                    className={`tab indicator ${activePage === 'edit' ? 'tab-active' : ''}`}
                >
                    <span>Edit</span>
                    {editData?.pending && <span className='indicator-item status status-secondary'></span>}
                </Link>
            )}

            <div className='grow'></div>

            <button className='btn btn-sm' onClick={fixADID}>
                Fix
            </button>

            {isADLoad ? (
                <button className='btn syncBtn btn-sm' disabled>
                    <span className='loading loading-spinner loading-sm'></span>
                </button>
            ) : (
                <button className='btn syncBtn btn-sm' onClick={runADUpdate}>
                    AD Sync
                </button>
            )}

            {/* <Link
                to='/settings'
                className={`tab ${
                    activePage === 'settings' ? 'tab-active' : ''
                }`}
            >
                <Icon svg='gear' size={5} />
            </Link> */}
        </header>
    )
}
