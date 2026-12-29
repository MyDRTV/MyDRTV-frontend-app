import { act, fireEvent, render } from "@testing-library/react-native";

import MovieSearch from "./MovieSearch";

describe("MovieSearch", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("debounces input and trims the search query", async () => {
    jest.useFakeTimers();
    const onSearch = jest.fn();
    const { getByLabelText } = await render(
      <MovieSearch onSearch={onSearch} />,
    );

    await fireEvent.changeText(
      getByLabelText("Search for movies"),
      "  The Bear  ",
    );

    await act(async () => {
      jest.advanceTimersByTime(299);
    });
    expect(onSearch).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith("The Bear");
  });

  it("submits immediately and does not run the pending debounce again", async () => {
    jest.useFakeTimers();
    const onSearch = jest.fn();
    const { getByLabelText } = await render(
      <MovieSearch onSearch={onSearch} />,
    );
    const input = getByLabelText("Search for movies");

    await fireEvent.changeText(input, "  Arrival ");
    await fireEvent(input, "submitEditing");

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith("Arrival");

    await act(async () => {
      jest.advanceTimersByTime(300);
    });
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it("clears the query and asks to show all movies", async () => {
    const onSearch = jest.fn();
    const { getByLabelText } = await render(
      <MovieSearch onSearch={onSearch} />,
    );

    await fireEvent.changeText(
      getByLabelText("Search for movies"),
      "Arrival",
    );
    await fireEvent.press(
      getByLabelText("Clear search and show all movies"),
    );

    expect(onSearch).toHaveBeenLastCalledWith("");
    expect(getByLabelText("Search for movies").props.value).toBe("");
  });
});
