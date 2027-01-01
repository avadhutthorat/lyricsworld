import React, { Component } from "react";
import { getTopTracks } from "./api";
const Context = React.createContext();

const reducer = (state, action) => {
  switch (action.type) {
    case "SEARCH_TRACKS":
      return {
        ...state,
        track_list: action.payload,
        error: null,
        heading: "Search Results"
      };
    case "LOAD_FAILED":
      return {
        ...state,
        error: "Songs could not be loaded. Please try again later."
      };
    default:
      return state;
  }
};

export class Provider extends Component {
  state = {
    track_list: undefined,
    heading: "Top 10 Tracks",
    error: null,
    dispatch: action => this.setState(state => reducer(state, action))
  };

  componentDidMount = () => {
    getTopTracks()
      .then(track_list => this.setState({ track_list }))
      .catch(err => {
        console.log(err);
        this.state.dispatch({ type: "LOAD_FAILED" });
      });
  };

  render() {
    return (
      <Context.Provider value={this.state}>
        {this.props.children}
      </Context.Provider>
    );
  }
}

export const Consumer = Context.Consumer;
