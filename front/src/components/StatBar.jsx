import LabelsContext from '../context/context'
import { useContext, useEffect } from 'react'
import { getLastAD } from '../context/actions'

export default function StatBar() {
    let { status, lastAD, activePage, dispatch } = useContext(LabelsContext)

    useEffect(() => {
        if (!lastAD) {
            ;(async () => {
                let ad = await getLastAD()
                dispatch({ lastAD: ad })
            })()
        }
    }, [])

    return (
        <div className='statBar'>
            <span>{status}</span>
            <span> Last AD Sync {lastAD}</span>
        </div>
    )
}
