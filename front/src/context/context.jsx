import { createContext, useReducer } from 'react'
import labelsReducer from './reducer'

let LabelsContext = createContext()

export function LabelsProvider({ children }) {
    let resetFilters = {
        rmType: { val: '', id: '' },
        dept: { val: '', id: '' },
        img: { val: '', id: '' },
        active: { val: 'Yes', id: 1 },
        clear: true,
    }
    const initialState = {
        activePage: 'home',
        editData: null,
        addData: null,
        users: [],
        resetForm: false,
        activeFilters: resetFilters,
        searchText: '',
        resetFilters: resetFilters,
        saveChecked: [],
        sort: {
            col: 'fName',
            dir: 'asc',
        },
        usrTotal: 0,
        prefs: {},
        status: '',
        lastAD: null,
        tempRoom: null,
        editRoom: null,
        editSub: null,
        floor: 1,
        zoom: 1,
        depts: [],
        types: [],
        heads: [],
        rmTypes: [],
        activeUsers: {},
        inactiveUsers: {},
        locHeads: [],
        templates: [],
    }

    const [state, dispatch] = useReducer(labelsReducer, initialState)
    return <LabelsContext.Provider value={{ ...state, dispatch }}>{children}</LabelsContext.Provider>
}

export default LabelsContext
